/**
 * chatbot.js - Core KGChatBot logic, mock interviews, and Gemini API client.
 */
import { INTERVIEW_QUESTIONS } from './questions.js';
import { StorageManager } from './storage.js';

export const ChatbotState = {
  activeMode: 'none', // 'none', 'interview', 'qna'
  category: '',
  difficulty: '',
  questions: [], // Current set of questions in the interview session
  currentIndex: 0,
  answers: [], // Array of { questionId, userAnswer, userCode, score, feedback }
  isTyping: false
};

export const ChatbotEngine = {
  // --- Check API Key ---
  hasApiKey() {
    return !!StorageManager.getApiKey();
  },

  // --- Start Interview ---
  startInterview(category, difficulty) {
    ChatbotState.activeMode = 'interview';
    ChatbotState.category = category;
    ChatbotState.difficulty = difficulty;
    ChatbotState.currentIndex = 0;
    ChatbotState.answers = [];
    
    // Fetch questions from database
    const allCategoryQuestions = INTERVIEW_QUESTIONS[category]?.[difficulty] || [];
    
    if (allCategoryQuestions.length === 0) {
      throw new Error(`No questions available for ${category} (${difficulty}).`);
    }
    
    // Select a randomized set of up to 3 questions for the session
    const shuffled = [...allCategoryQuestions].sort(() => 0.5 - Math.random());
    ChatbotState.questions = shuffled.slice(0, 3);
    
    return ChatbotState.questions[0];
  },

  // --- End Interview & Calculate Score ---
  finishInterview() {
    ChatbotState.activeMode = 'none';
    
    if (ChatbotState.answers.length === 0) {
      return null;
    }
    
    const totalQuestions = ChatbotState.answers.length;
    const totalScore = ChatbotState.answers.reduce((sum, ans) => sum + ans.score, 0);
    const averageScore = Math.round(totalScore / totalQuestions);
    
    // XP reward calculation
    // Base XP: 100 per question answered. Performance bonus: up to 200 XP based on score.
    const baseXp = totalQuestions * 100;
    const bonusXp = Math.round((averageScore / 100) * 200);
    const totalXpEarned = baseXp + bonusXp;
    
    // Update local statistics and history
    StorageManager.updateStats(ChatbotState.category, averageScore, totalQuestions);
    const xpResult = StorageManager.addXp(totalXpEarned);
    
    const record = {
      id: 'int_' + Date.now(),
      date: new Date().toLocaleDateString(),
      category: ChatbotState.category,
      difficulty: ChatbotState.difficulty,
      score: averageScore,
      totalQuestions,
      xpEarned: totalXpEarned
    };
    
    StorageManager.addHistoryRecord(record);
    
    return {
      averageScore,
      xpEarned: totalXpEarned,
      xpResult,
      totalQuestions,
      category: ChatbotState.category,
      difficulty: ChatbotState.difficulty
    };
  },

  // --- Evaluate Answer (AI or Local Fallback) ---
  async evaluateAnswer(userAnswerText, userCodeSnippet) {
    const currentQuestion = ChatbotState.questions[ChatbotState.currentIndex];
    const apiKey = StorageManager.getApiKey();
    
    if (apiKey) {
      try {
        return await this.evaluateWithGemini(apiKey, currentQuestion, userAnswerText, userCodeSnippet);
      } catch (err) {
        console.warn('Gemini API evaluation failed, falling back to local grading:', err);
        return this.evaluateLocally(currentQuestion, userAnswerText, userCodeSnippet);
      }
    } else {
      // Offline / No API Key -> Local Grader
      return this.evaluateLocally(currentQuestion, userAnswerText, userCodeSnippet);
    }
  },

  // --- Gemini API Evaluator ---
  async evaluateWithGemini(apiKey, question, answerText, codeSnippet) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    
    const prompt = `You are an expert technical interviewer assessing a candidate's answer for an interview preparation app.
Assess the following question:
Category: ${ChatbotState.category}
Difficulty: ${ChatbotState.difficulty}
Question Title: ${question.title}
Question Description: ${question.question}

Candidate's Answer:
"${answerText}"

Candidate's Code Submission (Optional):
\`\`\`
${codeSnippet || 'No code submitted.'}
\`\`\`

Model Answer Reference:
"${question.modelAnswer}"

Evaluate the answer. You MUST respond in a strict JSON format with exactly the following fields (do not include markdown code block characters like \`\`\`json around the response, just return raw JSON text):
{
  "score": <number between 0 and 100>,
  "passed": <true or false, pass threshold is 60>,
  "feedback": "<detailed evaluation explaining what the candidate did well, what keywords or concepts they missed, and any optimization or fixes needed in their code. Use markdown formatting inside the string. Keep it direct and constructive.>"
}`;

    const requestBody = {
      contents: [{
        parts: [{ text: prompt }]
      }],
      generationConfig: {
        responseMimeType: "application/json"
      }
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }

    const resData = await response.json();
    const responseText = resData.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!responseText) {
      throw new Error('Empty response from Gemini API');
    }

    return JSON.parse(responseText.trim());
  },

  // --- Local Fallback Grader ---
  evaluateLocally(question, answerText, codeSnippet) {
    const cleanAnswer = (answerText || '').toLowerCase();
    const cleanCode = (codeSnippet || '').toLowerCase();
    const combined = cleanAnswer + ' ' + cleanCode;
    
    const keywords = question.keywords || [];
    let matchedCount = 0;
    const matchedKeywords = [];
    const missedKeywords = [];
    
    keywords.forEach(kw => {
      if (combined.includes(kw.toLowerCase())) {
        matchedCount++;
        matchedKeywords.push(kw);
      } else {
        missedKeywords.push(kw);
      }
    });
    
    // Score calculation
    // Base 40 points for effort. 60 points scaled by keyword match fraction.
    const keywordFraction = keywords.length > 0 ? (matchedCount / keywords.length) : 1;
    let score = Math.round(40 + (keywordFraction * 60));
    
    // Code bonus / penalty check
    if (question.codeTemplate && question.codeTemplate !== '# No template required' && !codeSnippet) {
      score = Math.max(30, score - 15); // Deduct for skipping code
    }
    
    const passed = score >= 60;
    
    // Construct local feedback string
    let feedback = '';
    if (score >= 85) {
      feedback = `**Excellent response!** You demonstrated a strong understanding of this concept. `;
    } else if (score >= 60) {
      feedback = `**Solid answer!** You hit the main points but could expand on details. `;
    } else {
      feedback = `**Keep practicing.** This is a core topic that needs a bit more depth. `;
    }
    
    if (matchedKeywords.length > 0) {
      feedback += `You correctly referenced key concepts: *${matchedKeywords.join(', ')}*. `;
    }
    if (missedKeywords.length > 0) {
      feedback += `To make your answer stronger, try to incorporate or explain: *${missedKeywords.join(', ')}*. `;
    }
    
    if (codeSnippet) {
      feedback += `\n\n*Code Check*: We detected your code submission. Ensure you understand the syntax differences highlighted in the model answer.`;
    } else if (question.codeTemplate) {
      feedback += `\n\n*Suggestion*: For coding interviews, writing out short code examples is highly recommended to demonstrate technical syntax fluency.`;
    }
    
    return {
      score,
      passed,
      feedback
    };
  },

  // --- General Q&A Chat Client ---
  async askGeneralQuestion(userInputText) {
    const apiKey = StorageManager.getApiKey();
    
    if (apiKey) {
      try {
        return await this.askGemini(apiKey, userInputText);
      } catch (err) {
        console.warn('Gemini chat failed, falling back to local logic:', err);
        return this.localQnaFallback(userInputText);
      }
    } else {
      return this.localQnaFallback(userInputText);
    }
  },

  async askGemini(apiKey, userMsg) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    
    const prompt = `You are KGChatBot, a friendly and experienced technical interview preparation assistant.
The user is asking you a technical question or asking for interview tips:
"${userMsg}"

Provide a concise, professional answer. Explain the concepts clearly, provide clean code snippets with markdown formatting if applicable, and offer solid tips for coding interviews. Keep your response under 300 words.`;

    const requestBody = {
      contents: [{
        parts: [{ text: prompt }]
      }]
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`API status ${response.status}`);
    }

    const resData = await response.json();
    const answer = resData.candidates?.[0]?.content?.parts?.[0]?.text;
    return answer || "I'm sorry, I encountered an empty response. Please try again.";
  },

  localQnaFallback(userMsg) {
    const query = userMsg.toLowerCase();
    
    // Check for some keywords to guide them
    if (query.includes('python') || query.includes('list') || query.includes('decorator') || query.includes('gil')) {
      return `I see you are asking about **Python**! 
For a deep dive, I recommend going to the **Study Hub** tab in the sidebar where I have detailed guides on:
- Python OOP and Access Modifiers
- Python Garbage Collection
- The Global Interpreter Lock (GIL)

*Note: Connect your Gemini API Key in the Settings tab to chat dynamically and ask any custom questions!*`;
    }
    
    if (query.includes('pointer') || query.includes('malloc') || query.includes('structure padding') || query.length < 5) {
      return `It looks like you might be interested in **C/C++ concepts**!
In the **Study Hub** and **Flashcards** tabs, you will find comprehensive explanations on:
- Pointer arithmetic and memory deallocation
- Struct alignment padding
- Virtual functions & polymorphism (Vtables)
- Smart pointers (shared_ptr vs unique_ptr)

*Tip: Paste a Gemini API Key in Settings to get real-time dynamic coding support from me.*`;
    }

    if (query.includes('sql') || query.includes('join') || query.includes('index') || query.includes('acid') || query.includes('database')) {
      return `Are you preparing for a **Database/SQL** interview?
Check out the **Study Hub** tab for detailed deep-dives into:
- Joins (Inner, Left, Outer)
- Database Indexing (B-Trees vs Hashes)
- Normalization (1NF, 2NF, 3NF, BCNF)
- Transaction ACID properties

*Tip: Start a Mock Interview in Databases to test your SQL queries!*`;
    }

    return `Hello! I am KGChatBot. In local fallback mode (offline), I can assist with standard interview categories.
Please:
1. Select a category and click **Start Mock Interview** above to begin practicing.
2. Visit the **Study Hub** or **Quick Quizzes** to practice core concepts.
3. Configure a **Gemini API Key** in the **Settings** tab to ask me anything and get intelligent, dynamic answers!`;
  },

  // --- Validate Key Connection ---
  async testApiKey(apiKey) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const requestBody = {
      contents: [{ parts: [{ text: "Hello" }] }]
    };
    
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });
      return response.ok;
    } catch (e) {
      return false;
    }
  }
};
