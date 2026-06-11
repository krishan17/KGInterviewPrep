/**
 * ui.js - Renders UI components, formatted markdown, and handles page actions.
 */
import { StorageManager } from './storage.js';
import { ChatbotState } from './chatbot.js';
import { FLASHCARDS, MCQ_QUESTIONS, STUDY_GUIDE_CONTENT } from './questions.js';

// --- Markdown & Code Formatter ---
export function formatMarkdown(text) {
  if (!text) return '';
  let html = text;
  
  // 1. Fenced Code Blocks: ```javascript ... ```
  html = html.replace(/```(\w*)\n([\s\S]*?)\n```/g, (match, lang, code) => {
    const escapedCode = code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return `<pre><code class="language-${lang || 'clike'}">${escapedCode}</code></pre>`;
  });
  
  // 2. Inline Code: `var x = 10`
  html = html.replace(/`([^`\n]+)`/g, '<code class="inline-code">$1</code>');
  
  // 3. Bold: **text**
  html = html.replace(/\*\*([\s\S]*?)\*\*/g, '<strong>$1</strong>');
  
  // 4. Italic: *text*
  html = html.replace(/\*([\s\S]*?)\*/g, '<em>$1</em>');
  
  // 5. Unordered list bullets: \n- item or \n* item
  html = html.replace(/^\s*[-*]\s+(.+)$/gm, '<li>$1</li>');
  
  // Wrap list tags
  html = html.replace(/(<li>[\s\S]*?<\/li>)/g, '<ul>$1</ul>');
  // Merge consecutive ul lists
  html = html.replace(/<\/ul>\s*<ul>/g, '');
  
  // 6. New lines (only those not inside lists or pre blocks)
  // Simple approximation: swap \n to <br> for plain text lines
  html = html.split('\n').map(line => {
    if (line.trim().startsWith('<pre') || line.trim().startsWith('<li') || line.trim().startsWith('<ul>') || line.trim().startsWith('</pre>') || line.trim().startsWith('</ul>')) {
      return line;
    }
    return line + '<br>';
  }).join('');
  
  // Clean redundant double breaks
  html = html.replace(/(<br>){2,}/g, '<br>');
  
  return html;
}

// --- UI Coordinator ---
export const UIEngine = {
  // Initialize navigation & core visual hooks
  init(appInstance) {
    this.app = appInstance;
    this.setupViewports();
  },

  setupViewports() {
    // Force dark theme class
    document.body.classList.add('dark-theme');
  },

  // --- Theme/Level Header ---
  updateHeaderAndXP() {
    const xp = StorageManager.getXp();
    const lvl = StorageManager.getLevel();
    
    // Level boundary: Level * 1000
    const targetXp = lvl * 1000;
    const percentage = Math.min(100, Math.round((xp / targetXp) * 100));
    
    document.getElementById('profile-level').textContent = `Lvl ${lvl} Developer`;
    document.getElementById('profile-xp').textContent = `XP: ${xp}/${targetXp}`;
    document.getElementById('xp-bar-fill').style.width = `${percentage}%`;
  },

  // --- API status badge ---
  updateApiStatus() {
    const hasKey = !!StorageManager.getApiKey();
    const dot = document.getElementById('api-status-dot');
    const text = document.getElementById('api-status-text');
    
    if (hasKey) {
      dot.classList.add('active');
      text.textContent = 'Gemini AI Online';
      text.style.color = 'var(--color-success)';
    } else {
      dot.classList.remove('active');
      text.textContent = 'Gemini AI Offline';
      text.style.color = 'var(--text-secondary)';
    }
  },

  // --- Dashboard Tab ---
  renderDashboard() {
    this.updateHeaderAndXP();
    
    const stats = StorageManager.getStats();
    
    // Update individual topic widgets
    this.setTopicStats('py', stats.python);
    this.setTopicStats('c', stats.c);
    this.setTopicStats('cpp', stats.cpp);
    this.setTopicStats('db', stats.database);
    
    // History logs
    const history = StorageManager.getHistory();
    const listContainer = document.getElementById('history-list');
    
    if (history.length === 0) {
      listContainer.innerHTML = `
        <div class="no-history-state">
          <p>No interviews completed yet. Select a category and start practicing!</p>
        </div>`;
      return;
    }
    
    listContainer.innerHTML = history.map(item => {
      let scoreClass = 'score-low';
      if (item.score >= 80) scoreClass = 'score-high';
      else if (item.score >= 60) scoreClass = 'score-medium';
      
      const catLabel = item.category === 'cpp' ? 'C++' : item.category.toUpperCase();
      const diffLabel = item.difficulty.charAt(0).toUpperCase() + item.difficulty.slice(1);
      
      return `
        <div class="history-item-row">
          <div class="history-meta-info">
            <span class="history-badge badge-${item.category}">${catLabel}</span>
            <div class="history-date-topic">
              <span class="history-topic">${diffLabel} Mock Test</span>
              <span class="history-date">${item.date}</span>
            </div>
          </div>
          <div class="history-score-display ${scoreClass}">
            ${item.score}% <span style="font-size:11px;color:var(--text-muted);">+${item.xpEarned}XP</span>
          </div>
        </div>
      `;
    }).join('');
  },

  setTopicStats(prefix, topicData) {
    if (!topicData) return;
    
    const avgScore = topicData.answered > 0 ? Math.round(topicData.totalScore / (topicData.answered / 3)) : 0;
    // Cap score at 100
    const clampedScore = Math.min(100, avgScore);
    
    document.getElementById(`stat-${prefix}-score`).textContent = `${clampedScore}%`;
    document.getElementById(`stat-${prefix}-answered`).textContent = `${topicData.answered} Answered`;
    
    // Mastery bars
    document.getElementById(`${prefix}-mastery-text`).textContent = `${clampedScore}%`;
    document.getElementById(`${prefix}-mastery-bar`).style.width = `${clampedScore}%`;
  },

  // --- Chat Room Panel ---
  appendBotMessage(content, animate = true) {
    const chatContainer = document.getElementById('chat-messages');
    const msgDiv = document.createElement('div');
    msgDiv.className = `bot-message message ${animate ? 'animated-slide-in' : ''}`;
    
    msgDiv.innerHTML = `
      <div class="avatar">KG</div>
      <div class="message-bubble">${formatMarkdown(content)}</div>
    `;
    
    chatContainer.appendChild(msgDiv);
    this.scrollToBottom();
    
    // Apply syntax highlighting to code segments
    Prism.highlightAllUnder(msgDiv);
  },

  appendUserMessage(text, code = '') {
    const chatContainer = document.getElementById('chat-messages');
    const msgDiv = document.createElement('div');
    msgDiv.className = 'user-message message';
    
    let bubbleContent = `<p>${text || ''}</p>`;
    if (code) {
      bubbleContent += `<pre><code class="language-clike">${code}</code></pre>`;
    }
    
    msgDiv.innerHTML = `
      <div class="avatar">ME</div>
      <div class="message-bubble">${bubbleContent}</div>
    `;
    
    chatContainer.appendChild(msgDiv);
    this.scrollToBottom();
    
    Prism.highlightAllUnder(msgDiv);
  },

  appendEvaluationMessage(score, passed, feedback, modelAnswer) {
    const chatContainer = document.getElementById('chat-messages');
    const evalDiv = document.createElement('div');
    evalDiv.className = 'bot-message message';
    
    const passClass = passed ? 'pass' : 'fail';
    const passLabel = passed ? 'PASSED (60% threshold)' : 'RETRY NEEDED';
    
    evalDiv.innerHTML = `
      <div class="avatar">KG</div>
      <div class="message-bubble">
        <p><strong>Evaluation Score: ${score}/100</strong></p>
        <div class="grade-panel ${passClass}">
          <div class="grade-header">
            <span>Result: ${passLabel}</span>
            <span>Score: ${score}%</span>
          </div>
          <div class="grade-feedback">${formatMarkdown(feedback)}</div>
        </div>
        <p style="margin-top: 14px;"><strong>Reference Model Answer:</strong></p>
        ${formatMarkdown(modelAnswer)}
      </div>
    `;
    
    chatContainer.appendChild(evalDiv);
    this.scrollToBottom();
    
    Prism.highlightAllUnder(evalDiv);
  },

  scrollToBottom() {
    const viewport = document.querySelector('.chat-viewport');
    viewport.scrollTop = viewport.scrollHeight;
  },

  toggleTypingIndicator(show) {
    const indicator = document.getElementById('chat-typing-indicator');
    indicator.style.display = show ? 'inline-flex' : 'none';
    this.scrollToBottom();
  },

  clearChat() {
    document.getElementById('chat-messages').innerHTML = '';
  },

  // --- Flashcard Tab ---
  flashcardState: {
    deck: 'python',
    index: 0,
    list: []
  },

  initFlashcards() {
    // Add flip event
    const cardElement = document.getElementById('flashcard');
    cardElement.onclick = () => {
      cardElement.classList.toggle('flipped');
    };
    
    // Deck selection click listeners
    const deckBtns = document.querySelectorAll('#quiz-pane-flashcard .deck-btn');
    deckBtns.forEach(btn => {
      btn.onclick = (e) => {
        deckBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        this.loadFlashcardDeck(e.target.dataset.deck);
      };
    });
    
    // Next / Prev listeners
    document.getElementById('prev-card-btn').onclick = () => this.shiftFlashcard(-1);
    document.getElementById('next-card-btn').onclick = () => this.shiftFlashcard(1);
    
    // Evaluation feedback buttons
    document.getElementById('card-fail-btn').onclick = (e) => {
      e.stopPropagation(); // Stop flip trigger
      this.handleCardEvaluation(false);
    };
    
    document.getElementById('card-pass-btn').onclick = (e) => {
      e.stopPropagation();
      this.handleCardEvaluation(true);
    };

    // Load initial deck
    this.loadFlashcardDeck('python');
  },

  loadFlashcardDeck(deckName) {
    this.flashcardState.deck = deckName;
    this.flashcardState.index = 0;
    this.flashcardState.list = FLASHCARDS[deckName] || [];
    this.renderFlashcard();
  },

  renderFlashcard() {
    const cardElement = document.getElementById('flashcard');
    cardElement.classList.remove('flipped'); // Reset flip state
    
    if (this.flashcardState.list.length === 0) return;
    
    const card = this.flashcardState.list[this.flashcardState.index];
    const categoryName = this.flashcardState.deck.toUpperCase();
    
    document.getElementById('card-tag').textContent = categoryName;
    document.getElementById('card-back-tag').textContent = `${categoryName} EXPLANATION`;
    document.getElementById('card-question').textContent = card.front;
    document.getElementById('card-answer').innerHTML = formatMarkdown(card.back);
    
    document.getElementById('deck-progress-text').textContent = 
      `Card ${this.flashcardState.index + 1} of ${this.flashcardState.list.length}`;
      
    Prism.highlightAllUnder(cardElement);
  },

  shiftFlashcard(direction) {
    const len = this.flashcardState.list.length;
    if (len === 0) return;
    
    let nextIdx = this.flashcardState.index + direction;
    if (nextIdx < 0) nextIdx = len - 1;
    if (nextIdx >= len) nextIdx = 0;
    
    this.flashcardState.index = nextIdx;
    this.renderFlashcard();
  },

  handleCardEvaluation(isPass) {
    // Reward small XP points for reviewing flashcards: 10 XP for review, 20 XP for correct
    const xpReward = isPass ? 20 : 10;
    const res = StorageManager.addXp(xpReward);
    this.updateHeaderAndXP();
    
    // Auto-advance to next card with brief timeout
    setTimeout(() => {
      this.shiftFlashcard(1);
    }, 200);
  },

  // --- MCQ Tab ---
  mcqState: {
    subject: 'python',
    index: 0,
    list: [],
    correctCount: 0,
    hasAnswered: false
  },

  initMCQ() {
    const subjectBtns = document.querySelectorAll('#quiz-pane-mcq .deck-btn');
    subjectBtns.forEach(btn => {
      btn.onclick = (e) => {
        subjectBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        this.loadMcqSubject(e.target.dataset.mcqSubject);
      };
    });
    
    document.getElementById('mcq-next-btn').onclick = () => this.advanceMcq();
    
    // Load initial
    this.loadMcqSubject('python');
  },

  loadMcqSubject(subName) {
    this.mcqState.subject = subName;
    this.mcqState.index = 0;
    this.mcqState.list = MCQ_QUESTIONS[subName] || [];
    this.mcqState.correctCount = 0;
    this.mcqState.hasAnswered = false;
    this.renderMcqQuestion();
  },

  renderMcqQuestion() {
    this.mcqState.hasAnswered = false;
    
    // Hide feedback panel
    const feedbackPanel = document.getElementById('mcq-feedback');
    feedbackPanel.style.display = 'none';
    
    if (this.mcqState.list.length === 0) return;
    
    const mcq = this.mcqState.list[this.mcqState.index];
    
    // Stats tracking labels
    document.getElementById('mcq-score-tracking').textContent = 
      `Score: ${this.mcqState.correctCount} / ${this.mcqState.index}`;
    document.getElementById('mcq-progress-tracking').textContent = 
      `Question ${this.mcqState.index + 1} / ${this.mcqState.list.length}`;
      
    document.getElementById('mcq-question').textContent = mcq.question;
    
    // Options buttons
    const optionsContainer = document.getElementById('mcq-options');
    optionsContainer.innerHTML = mcq.options.map((opt, idx) => {
      return `<button class="mcq-option" data-idx="${idx}">${opt}</button>`;
    }).join('');
    
    // Bind option click triggers
    const optButtons = optionsContainer.querySelectorAll('.mcq-option');
    optButtons.forEach(btn => {
      btn.onclick = (e) => this.handleMcqSelection(parseInt(e.target.dataset.idx, 10));
    });
  },

  handleMcqSelection(selectedIdx) {
    if (this.mcqState.hasAnswered) return;
    this.mcqState.hasAnswered = true;
    
    const mcq = this.mcqState.list[this.mcqState.index];
    const isCorrect = (selectedIdx === mcq.correctIdx);
    
    // Highlight options
    const optButtons = document.querySelectorAll('#mcq-options .mcq-option');
    optButtons.forEach((btn, idx) => {
      btn.disabled = true; // Disable further actions
      if (idx === mcq.correctIdx) {
        btn.classList.add('correct');
      } else if (idx === selectedIdx) {
        btn.classList.add('wrong');
      }
    });
    
    if (isCorrect) {
      this.mcqState.correctCount++;
      StorageManager.updateMcqScore(true);
      StorageManager.addXp(30); // MCQ rewards 30 XP
    } else {
      StorageManager.updateMcqScore(false);
      StorageManager.addXp(10); // Deduct/minor 10 XP reward for attempting
    }
    
    this.updateHeaderAndXP();
    
    // Show Feedback Box
    const feedbackPanel = document.getElementById('mcq-feedback');
    const textEl = document.getElementById('mcq-feedback-text');
    
    feedbackPanel.style.display = 'block';
    if (isCorrect) {
      textEl.innerHTML = `<span style="color:var(--color-success); font-weight:700;">✓ Correct!</span><br>${mcq.feedback}`;
    } else {
      textEl.innerHTML = `<span style="color:var(--color-danger); font-weight:700;">✗ Incorrect.</span> The correct answer is: ${mcq.options[mcq.correctIdx]}<br><br>${mcq.feedback}`;
    }
  },

  advanceMcq() {
    const len = this.mcqState.list.length;
    this.mcqState.index++;
    
    if (this.mcqState.index >= len) {
      // Completed subject set
      const scorePercentage = Math.round((this.mcqState.correctCount / len) * 100);
      alert(`MCQ Quiz completed! You scored ${this.mcqState.correctCount} out of ${len} (${scorePercentage}%).`);
      this.loadMcqSubject(this.mcqState.subject); // Reset subject set
    } else {
      this.renderMcqQuestion();
    }
  },

  // --- Study Hub Tab ---
  initStudyHub() {
    const studyBtns = document.querySelectorAll('[data-study-topic]');
    studyBtns.forEach(btn => {
      btn.onclick = (e) => {
        const topic = e.target.dataset.studyTopic;
        this.openStudyModal(topic);
      };
    });
    
    document.getElementById('close-study-modal-btn').onclick = () => {
      this.closeStudyModal();
    };
    
    // Close modal on background click
    const modal = document.getElementById('study-modal');
    modal.onclick = (e) => {
      if (e.target === modal) this.closeStudyModal();
    };
  },

  openStudyModal(topicKey) {
    const content = STUDY_GUIDE_CONTENT[topicKey];
    if (!content) return;
    
    // Map code topics to human titles
    const title = topicKey.split('_').map(w => w.toUpperCase()).join(' ');
    
    document.getElementById('study-modal-title').textContent = title;
    
    const body = document.getElementById('study-modal-body');
    body.innerHTML = content;
    
    document.getElementById('study-modal').style.display = 'flex';
    
    // Apply highlighting
    Prism.highlightAllUnder(body);
  },

  closeStudyModal() {
    document.getElementById('study-modal').style.display = 'none';
  }
};
