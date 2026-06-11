/**
 * StorageManager - Handles data persistence using browser localStorage.
 */
export const StorageManager = {
  KEYS: {
    API_KEY: 'kg_chatbot_api_key',
    XP: 'kg_chatbot_xp',
    LEVEL: 'kg_chatbot_level',
    HISTORY: 'kg_chatbot_history',
    STATS: 'kg_chatbot_stats',
    MCQ_SCORE: 'kg_chatbot_mcq_score'
  },

  // --- API Key ---
  getApiKey() {
    return localStorage.getItem(this.KEYS.API_KEY) || '';
  },

  saveApiKey(key) {
    if (key) {
      localStorage.setItem(this.KEYS.API_KEY, key.trim());
    } else {
      localStorage.removeItem(this.KEYS.API_KEY);
    }
  },

  // --- XP & Progression ---
  getXp() {
    const xp = localStorage.getItem(this.KEYS.XP);
    return xp ? parseInt(xp, 10) : 0;
  },

  getLevel() {
    const lvl = localStorage.getItem(this.KEYS.LEVEL);
    return lvl ? parseInt(lvl, 10) : 1;
  },

  addXp(amount) {
    let xp = this.getXp();
    let lvl = this.getLevel();
    xp += amount;
    
    // Level Up logic: Level starts at 1, requires Level * 1000 XP to advance
    let nextLevelXp = lvl * 1000;
    let leveledUp = false;
    
    while (xp >= nextLevelXp) {
      xp -= nextLevelXp;
      lvl++;
      nextLevelXp = lvl * 1000;
      leveledUp = true;
    }
    
    localStorage.setItem(this.KEYS.XP, xp.toString());
    localStorage.setItem(this.KEYS.LEVEL, lvl.toString());
    
    return { xp, level: lvl, leveledUp };
  },

  // --- Interview History ---
  getHistory() {
    const data = localStorage.getItem(this.KEYS.HISTORY);
    return data ? JSON.parse(data) : [];
  },

  addHistoryRecord(record) {
    // Record format: { id, date, category, difficulty, score, totalQuestions, xpEarned }
    const history = this.getHistory();
    history.unshift(record); // Add to beginning (most recent first)
    
    // Keep max 50 items
    if (history.length > 50) {
      history.pop();
    }
    
    localStorage.setItem(this.KEYS.HISTORY, JSON.stringify(history));
    return history;
  },

  // --- Statistics by Topic ---
  getStats() {
    const data = localStorage.getItem(this.KEYS.STATS);
    const defaultStats = {
      python: { answered: 0, correct: 0, totalScore: 0 },
      c: { answered: 0, correct: 0, totalScore: 0 },
      cpp: { answered: 0, correct: 0, totalScore: 0 },
      database: { answered: 0, correct: 0, totalScore: 0 }
    };
    
    if (!data) return defaultStats;
    
    // Merge loaded data with defaults to ensure compatibility
    try {
      const parsed = JSON.parse(data);
      return { ...defaultStats, ...parsed };
    } catch (e) {
      return defaultStats;
    }
  },

  updateStats(category, scorePercentage, questionsCount) {
    const stats = this.getStats();
    if (!stats[category]) {
      stats[category] = { answered: 0, correct: 0, totalScore: 0 };
    }
    
    stats[category].answered += questionsCount;
    // Assume "correct" corresponds to score proportion
    const correctFraction = scorePercentage / 100;
    stats[category].correct += Math.round(questionsCount * correctFraction);
    stats[category].totalScore += scorePercentage;
    
    localStorage.setItem(this.KEYS.STATS, JSON.stringify(stats));
    return stats;
  },

  // --- MCQ Tracker ---
  getMcqScore() {
    const data = localStorage.getItem(this.KEYS.MCQ_SCORE);
    return data ? JSON.parse(data) : { correct: 0, total: 0 };
  },

  updateMcqScore(isCorrect) {
    const score = this.getMcqScore();
    score.total++;
    if (isCorrect) score.correct++;
    localStorage.setItem(this.KEYS.MCQ_SCORE, JSON.stringify(score));
    return score;
  },

  // --- Reset All Data ---
  clearAllData() {
    localStorage.removeItem(this.KEYS.XP);
    localStorage.removeItem(this.KEYS.LEVEL);
    localStorage.removeItem(this.KEYS.HISTORY);
    localStorage.removeItem(this.KEYS.STATS);
    localStorage.removeItem(this.KEYS.MCQ_SCORE);
    // Note: We deliberately preserve the API Key for user convenience, 
    // but we can delete it too if required. Let's delete it too to represent a full clean wipe.
    localStorage.removeItem(this.KEYS.API_KEY);
  }
};
