// src/types/gamification.ts
// Gamification and Progression System types

export type StarRating = 0 | 1 | 2 | 3;
export type BadgeRarity = 'common' | 'rare' | 'epic' | 'legendary';
export type RewardCategory = 'chemical' | 'tool' | 'avatar' | 'lab_theme' | 'zone';

export interface StageMission {
  id: string; // e.g. "S-Z1-01"
  zoneId: 'zone1' | 'zone2' | 'zone3' | 'zone4';
  grade: number; // 6 to 12
  subject: 'KHTN' | 'Chemistry' | 'Physics' | 'Biology';
  title: string;
  subtitle: string;
  durationMinutes: number; // 10-15 min
  baseXP: number;
  theorySummary: string[];
  labType: 'chemistry' | 'physics' | 'biology' | 'periodic_table' | 'boss_battle';
  labReferenceId: string;
  unlockRequirementStageId?: string;
  bossStage?: boolean;
  misconceptionsTargeted: string[];
  rewards: {
    xp: number;
    badgeId?: string;
    unlockItemId?: string;
  };
}

export interface ZoneData {
  id: 'zone1' | 'zone2' | 'zone3' | 'zone4';
  title: string;
  subtitle: string;
  targetGrades: string;
  themeColor: string;
  stages: StageMission[];
  bossMission: StageMission;
}

export interface BadgeDefinition {
  id: string;
  name: string;
  name_en?: string;
  description: string;
  description_en?: string;
  rarity: BadgeRarity;
  iconName: string;
  requirementDescription: string;
  requirementDescription_en?: string;
}

export interface UnlockRewardItem {
  id: string;
  name: string;
  name_en?: string;
  category: RewardCategory;
  description: string;
  description_en?: string;
  thumbnail: string;
  unlockCondition: string;
  unlockCondition_en?: string;
}

export interface LeitnerReviewItem {
  questionId: string;
  box: 1 | 2 | 3 | 4 | 5; // Box 1 to 5
  nextReviewDate: string; // YYYY-MM-DD
  history: {
    answeredAt: string;
    isCorrect: boolean;
  }[];
}

export interface DailyQuest {
  id: string;
  title: string;
  targetCount: number;
  currentCount: number;
  isCompleted: boolean;
  rewardXP: number;
}

export interface UserGamificationProfile {
  userId: string;
  nickname: string;
  avatarId: string;
  selectedLabTheme: string;
  level: number;
  currentXP: number;
  totalXP: number;
  streakDays: number;
  weeklyStreakFreezeAvailable: boolean;
  lastActiveDate: string;
  completedStages: Record<string, { stars: StarRating; bestScore: number; completedAt: string }>;
  unlockedBadges: string[]; // Badge IDs
  unlockedRewards: string[]; // Reward IDs
  leitnerQueue: LeitnerReviewItem[];
  dailyQuests: DailyQuest[];
}

