/**
 * app.js - Main coordinator and router for the KGChatBot application.
 */
import { StorageManager } from './storage.js';
import { ChatbotEngine, ChatbotState } from './chatbot.js';
import { UIEngine } from './ui.js';

class App {
  constructor() {
    this.currentTab = 'dashboard';
  }

  init() {
    // 1. Initialize UI renderer
    UIEngine.init(this);
    
    // 2. Load stored variables and update profile stats
    UIEngine.updateHeaderAndXP();
    UIEngine.updateApiStatus();
    UIEngine.renderDashboard();
    
    // 3. Setup Navigation tabs
    this.setupNavigation();
    
    // 4. Setup Event Listeners
    this.setupEventListeners();
    
    // 5. Initialize Sub-panels
    UIEngine.initFlashcards();
    UIEngine.initMCQ();
    UIEngine.initStudyHub();
    
    console.log('KGChatBot successfully initialized.');
  }

  // --- Router Tab Swapping ---
  setupNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    navButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const tabName = btn.dataset.tab;
        
        // Remove active class
        navButtons.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        
        // Add active class
        btn.classList.add('active');
        const targetTab = document.getElementById(`tab-${tabName}`);
        if (targetTab) {
          targetTab.classList.add('active');
        }
        
        // Header title updates
        const pageTitle = document.getElementById('page-title');
        pageTitle.textContent = btn.innerText.trim();
        
        this.currentTab = tabName;
        
        // Re-render specifics if entering dashboard
        if (tabName === 'dashboard') {
          UIEngine.renderDashboard();
        }
      });
    });
  }

  switchTab(tabName) {
    const btn = document.querySelector(`.nav-btn[data-tab="${tabName}"]`);
    if (btn) btn.click();
  }

  // --- Main Chat & Settings Handlers ---
  setupEventListeners() {
    // Chatbot Panel controls
    document.getElementById('start-interview-btn').addEventListener('click', () => this.handleStartInterview());
    document.getElementById('ask-general-btn').addEventListener('click', () => this.handleStartGeneralChat());
    document.getElementById('send-msg-btn').addEventListener('click', () => this.handleSendMessage());
    document.getElementById('chat-input-text').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.handleSendMessage();
    });
    
    // Hint & Stop Controls
    document.getElementById('hint-btn').addEventListener('click', () => this.handleGetHint());
    document.getElementById('stop-interview-btn').addEventListener('click', () => this.handleStopInterview());
    
    // Code Workspace Drawer controls
    document.getElementById('toggle-code-btn').addEventListener('click', () => this.toggleCodeWorkspace());
    document.getElementById('close-editor-btn').addEventListener('click', () => this.toggleCodeWorkspace(false));
    
    // Settings API Key controls
    document.getElementById('save-key-btn').addEventListener('click', () => this.handleSaveApiKey());
    document.getElementById('test-key-btn').addEventListener('click', () => this.handleTestApiKey());
    document.getElementById('reset-data-btn').addEventListener('click', () => this.handleResetData());
    
    // Load saved API Key into input field
    const savedKey = StorageManager.getApiKey();
    if (savedKey) {
      document.getElementById('gemini-key').value = savedKey;
    }
  }

  // --- Code Editor Drawer toggle ---
  toggleCodeWorkspace(forceState) {
    const editor = document.getElementById('code-editor-expansion');
    const toggleBtn = document.getElementById('toggle-code-btn');
    
    const isShowing = (forceState !== undefined) ? forceState : (editor.style.display === 'none');
    
    if (isShowing) {
      editor.style.display = 'flex';
      toggleBtn.classList.add('active');
    } else {
      editor.style.display = 'none';
      toggleBtn.classList.remove('active');
    }
  }

  // --- Action: Start Mock Interview ---
  handleStartInterview() {
    const category = document.getElementById('chat-category').value;
    const difficulty = document.getElementById('chat-difficulty').value;
    
    try {
      const firstQuestion = ChatbotEngine.startInterview(category, difficulty);
      
      // Clean chat viewport and update controls
      UIEngine.clearChat();
      this.toggleInterviewUI(true);
      
      // Print welcome instructions
      const catName = category === 'cpp' ? 'C++' : category.toUpperCase();
      const diffName = difficulty.toUpperCase();
      
      UIEngine.appendBotMessage(`🎬 **Mock Interview Commenced**\n**Subject**: ${catName} (${diffName} level)\n**Instructions**: I will ask you 3 questions sequentially. You can write your explanation in the text input, and write/paste any supporting code code snippets by opening the **Code Workspace** (click the code button below).\n\nLet's begin! Here is the first question:`);
      
      // Ask first question
      setTimeout(() => {
        UIEngine.appendBotMessage(`### Question 1: ${firstQuestion.title}\n\n${firstQuestion.question}`);
        
        // Populate code template in editor if available
        const editorTextarea = document.getElementById('code-textarea');
        if (firstQuestion.codeTemplate) {
          editorTextarea.value = firstQuestion.codeTemplate;
          this.toggleCodeWorkspace(true);
        } else {
          editorTextarea.value = '';
          this.toggleCodeWorkspace(false);
        }
      }, 500);
      
    } catch (err) {
      alert(`Error starting interview: ${err.message}`);
    }
  }

  // --- Action: Start General Q&A Chat ---
  handleStartGeneralChat() {
    ChatbotState.activeMode = 'qna';
    this.toggleInterviewUI(false);
    
    UIEngine.clearChat();
    UIEngine.appendBotMessage(`💬 **KGChatBot General Q&A Mode Active**\nAsk me any questions about Python coding styles, C pointers, Object-Oriented principles, or database indexing, and I will do my best to explain!`);
  }

  // --- Toggle UI elements based on active Interview mode ---
  toggleInterviewUI(isInterviewActive) {
    const categorySelect = document.getElementById('chat-category');
    const diffSelect = document.getElementById('chat-difficulty');
    const startBtn = document.getElementById('start-interview-btn');
    const qnaBtn = document.getElementById('ask-general-btn');
    const stopBtn = document.getElementById('stop-interview-btn');
    const hintBtn = document.getElementById('hint-btn');
    
    if (isInterviewActive) {
      categorySelect.disabled = true;
      diffSelect.disabled = true;
      startBtn.disabled = true;
      qnaBtn.disabled = true;
      
      stopBtn.style.display = 'block';
      hintBtn.disabled = false;
    } else {
      categorySelect.disabled = false;
      diffSelect.disabled = false;
      startBtn.disabled = false;
      qnaBtn.disabled = false;
      
      stopBtn.style.display = 'none';
      hintBtn.disabled = true;
    }
  }

  // --- Action: Send Message / Evaluate Answer ---
  async handleSendMessage() {
    const textInput = document.getElementById('chat-input-text');
    const codeTextarea = document.getElementById('code-textarea');
    
    const text = textInput.value.trim();
    const code = codeTextarea.value.trim();
    
    if (!text && !code) return; // Empty input
    
    // Clear inputs immediately
    textInput.value = '';
    
    if (ChatbotState.activeMode === 'none') {
      UIEngine.appendUserMessage(text, code);
      UIEngine.appendBotMessage(`Please select an interview category and click **Start Mock Interview** or select **Quick Q&A Chat** to begin interactive prep.`);
      return;
    }
    
    // Display user's submission in chat
    UIEngine.appendUserMessage(text, code);
    
    // Set UI to loading state
    UIEngine.toggleTypingIndicator(true);
    
    if (ChatbotState.activeMode === 'interview') {
      const currentQuestion = ChatbotState.questions[ChatbotState.currentIndex];
      
      // Perform AI or Local grading
      const gradingResult = await ChatbotEngine.evaluateAnswer(text, code);
      
      // Stop typing animation
      UIEngine.toggleTypingIndicator(false);
      
      // Append evaluation details
      UIEngine.appendEvaluationMessage(
        gradingResult.score, 
        gradingResult.passed, 
        gradingResult.feedback, 
        currentQuestion.modelAnswer
      );
      
      // Record answer history
      ChatbotState.answers.push({
        questionId: currentQuestion.id,
        userAnswer: text,
        userCode: code,
        score: gradingResult.score,
        feedback: gradingResult.feedback
      });
      
      // Advance to next question or complete interview
      ChatbotState.currentIndex++;
      
      if (ChatbotState.currentIndex < ChatbotState.questions.length) {
        const nextQuestion = ChatbotState.questions[ChatbotState.currentIndex];
        
        UIEngine.toggleTypingIndicator(true);
        setTimeout(() => {
          UIEngine.toggleTypingIndicator(false);
          
          UIEngine.appendBotMessage(`### Question ${ChatbotState.currentIndex + 1}: ${nextQuestion.title}\n\n${nextQuestion.question}`);
          
          // Set next template if available
          if (nextQuestion.codeTemplate) {
            codeTextarea.value = nextQuestion.codeTemplate;
            this.toggleCodeWorkspace(true);
          } else {
            codeTextarea.value = '';
            this.toggleCodeWorkspace(false);
          }
        }, 1500);
      } else {
        // Mock session complete!
        this.processInterviewWrapup();
      }
      
    } else if (ChatbotState.activeMode === 'qna') {
      // General question mode
      const reply = await ChatbotEngine.askGeneralQuestion(text);
      UIEngine.toggleTypingIndicator(false);
      UIEngine.appendBotMessage(reply);
      
      // Reset code editor text
      codeTextarea.value = '';
    }
  }

  // --- Process and output final scorecard ---
  processInterviewWrapup() {
    const summary = ChatbotEngine.finishInterview();
    this.toggleInterviewUI(false);
    
    if (!summary) return;
    
    UIEngine.toggleTypingIndicator(true);
    
    setTimeout(() => {
      UIEngine.toggleTypingIndicator(false);
      
      let badgeColor = 'var(--color-danger)';
      let summaryPhrase = 'Need practice. Keep reviewing your notes and flashcards.';
      
      if (summary.averageScore >= 80) {
        badgeColor = 'var(--color-success)';
        summaryPhrase = 'Outstanding performance! You are fully prepared for this topic.';
      } else if (summary.averageScore >= 60) {
        badgeColor = 'var(--color-c)';
        summaryPhrase = 'Good work! A minor review of the highlighted code concepts will lock in your success.';
      }
      
      const scorecard = `
### 📊 Mock Interview Report Card
Your mock interview session is complete. Here is your evaluation report:

- **Category**: ${summary.category === 'cpp' ? 'C++' : summary.category.toUpperCase()}
- **Difficulty**: ${summary.difficulty.toUpperCase()}
- **Average Performance**: <span style="color:${badgeColor};font-weight:700;font-size:18px;">${summary.averageScore}%</span>
- **XP Reward**: +${summary.xpEarned} XP

**Interviewer Feedback:**
${summaryPhrase}

*All progress stats and logs are saved. Check out the **Dashboard** to view your overall preparation levels!*
      `;
      
      UIEngine.appendBotMessage(scorecard);
      UIEngine.updateHeaderAndXP();
      
      // Show level up popups if applicable
      if (summary.xpResult.leveledUp) {
        setTimeout(() => {
          alert(`🎉 Congratulations! You leveled up to Level ${summary.xpResult.level}!`);
        }, 800);
      }
    }, 1000);
  }

  // --- Action: Get Question Hint ---
  handleGetHint() {
    if (ChatbotState.activeMode !== 'interview') return;
    
    const currentQuestion = ChatbotState.questions[ChatbotState.currentIndex];
    if (currentQuestion && currentQuestion.hint) {
      UIEngine.appendBotMessage(`💡 **Hint**: ${currentQuestion.hint}`);
    }
  }

  // --- Action: Stop Interview Session early ---
  handleStopInterview() {
    const confirmStop = confirm('Are you sure you want to end this mock interview session? Your answered questions will be graded, but incomplete questions will earn 0%.');
    
    if (confirmStop) {
      // Pad remaining uncompleted questions with 0 score
      while (ChatbotState.answers.length < ChatbotState.questions.length) {
        ChatbotState.answers.push({
          questionId: ChatbotState.questions[ChatbotState.answers.length].id,
          userAnswer: '[Abandoned]',
          userCode: '',
          score: 0,
          feedback: 'Interview session abandoned early.'
        });
      }
      this.processInterviewWrapup();
    }
  }

  // --- Settings: Save API Key ---
  handleSaveApiKey() {
    const key = document.getElementById('gemini-key').value.trim();
    StorageManager.saveApiKey(key);
    UIEngine.updateApiStatus();
    
    if (key) {
      alert('API Key saved successfully! Evaluating connection...');
      this.handleTestApiKey();
    } else {
      alert('API Key removed. Chatbot has reverted to Offline local fallback mode.');
    }
  }

  // --- Settings: Test API Key Connection ---
  async handleTestApiKey() {
    const key = document.getElementById('gemini-key').value.trim();
    
    if (!key) {
      alert('Please enter an API Key first.');
      return;
    }
    
    const testBtn = document.getElementById('test-key-btn');
    testBtn.disabled = true;
    testBtn.textContent = 'Testing...';
    
    const works = await ChatbotEngine.testApiKey(key);
    
    testBtn.disabled = false;
    testBtn.textContent = 'Test Key';
    
    if (works) {
      alert('Success! Connected to Gemini API successfully. Chatbot is fully active.');
      // Save it just in case
      StorageManager.saveApiKey(key);
      UIEngine.updateApiStatus();
    } else {
      alert('Connection failed. Please check if your API Key is valid, has standard access, and your network connection is active.');
    }
  }

  // --- Settings: Reset Data ---
  handleResetData() {
    const confirmWipe = confirm('⚠️ WARNING: This will permanently wipe all XP, level data, mock test records, and scores. This cannot be undone. Are you sure you want to proceed?');
    
    if (confirmWipe) {
      StorageManager.clearAllData();
      alert('Platform progress has been reset.');
      window.location.reload();
    }
  }
}

// Bootstrap
const app = new App();
window.app = app; // Expose globally for page element click listeners
document.addEventListener('DOMContentLoaded', () => {
  app.init();
});
