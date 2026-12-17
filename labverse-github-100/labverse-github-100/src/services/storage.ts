// src/services/storage.ts
import { UserStats, AppTier } from '../types';

const STORAGE_KEY = 'chemlab_user_stats_v1';

const defaultStats: UserStats = {
  completedExperiments: [],
  totalQuestionsAnswered: 0,
  correctAnswersCount: 0,
  topicScores: {
    titration: { correct: 0, total: 0 },
    alpotassium: { correct: 0, total: 0 },
    electrolysis: { correct: 0, total: 0 },
    balancing: { correct: 0, total: 0 },
  },
  dailyAiQuestionsCount: 0,
  lastAiResetDate: new Date().toISOString().split('T')[0],
  memeModeEnabled: true,
  currentTier: 'standard',
};

export const storageService = {
  getStats(): UserStats {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return defaultStats;
      const parsed: UserStats = JSON.parse(data);

      // Reset daily AI question count if new day
      const today = new Date().toISOString().split('T')[0];
      if (parsed.lastAiResetDate !== today) {
        parsed.dailyAiQuestionsCount = 0;
        parsed.lastAiResetDate = today;
        this.saveStats(parsed);
      }
      return parsed;
    } catch {
      return defaultStats;
    }
  },

  saveStats(stats: UserStats) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch (e) {
      console.warn('Failed to save to localStorage:', e);
    }
  },

  markExperimentCompleted(expId: string) {
    const stats = this.getStats();
    if (!stats.completedExperiments.includes(expId)) {
      stats.completedExperiments.push(expId);
      this.saveStats(stats);
    }
  },

  recordQuizAnswer(topicId: string, isCorrect: boolean) {
    const stats = this.getStats();
    stats.totalQuestionsAnswered += 1;
    if (isCorrect) stats.correctAnswersCount += 1;

    if (!stats.topicScores[topicId]) {
      stats.topicScores[topicId] = { correct: 0, total: 0 };
    }
    stats.topicScores[topicId].total += 1;
    if (isCorrect) stats.topicScores[topicId].correct += 1;

    this.saveStats(stats);
  },

  toggleMemeMode(): boolean {
    const stats = this.getStats();
    stats.memeModeEnabled = !stats.memeModeEnabled;
    this.saveStats(stats);
    return stats.memeModeEnabled;
  },

  setTier(tier: AppTier) {
    const stats = this.getStats();
    stats.currentTier = tier;
    this.saveStats(stats);
  },

  canAskAi(tier: AppTier): { allowed: boolean; remaining: number } {
    if (tier === 'premium') {
      return { allowed: true, remaining: 999 };
    }
    const stats = this.getStats();
    const DAILY_LIMIT = 5;
    const remaining = Math.max(0, DAILY_LIMIT - stats.dailyAiQuestionsCount);
    return {
      allowed: remaining > 0,
      remaining,
    };
  },

  incrementAiQuestions() {
    const stats = this.getStats();
    stats.dailyAiQuestionsCount += 1;
    this.saveStats(stats);
  },
};
