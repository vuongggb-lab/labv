// src/types/index.ts

export type Language = 'vi' | 'en';
export type AppTier = 'standard' | 'premium';
export type GradeLevel = '10' | '11' | '12' | 'University';
export type SafetyLevel = 'safe' | 'caution' | 'danger' | 1 | 2 | 3 | 4;

export interface LocalizedString {
  vi: string;
  en: string;
}

export interface ReagentItem {
  id: string;
  formula: string;
  name: LocalizedString;
  concentration?: string;
  state: 'aqueous' | 'solid' | 'liquid' | 'gas';
  color: string;
  description: LocalizedString;
  hazardIcons?: ('flammable' | 'corrosive' | 'toxic' | 'explosive')[];
}

export interface ToolItem {
  id: string;
  name: LocalizedString;
  type: 'burette' | 'flask' | 'beaker' | 'power_supply' | 'tweezers' | 'dropper' | 'pipette' | 'stirrer' | 'test_tube' | 'burner' | 'balance';
  capacity?: number;
  currentVolume?: number;
  description: LocalizedString;
}

export interface PhenomenonStage {
  stageId: string;
  thresholdCondition: string;
  title: LocalizedString;
  observation: LocalizedString;
  explanation: LocalizedString;
}

export interface InstructionStep {
  step: number;
  title: LocalizedString;
  action: LocalizedString;
  detail: LocalizedString;
}

export interface ExperimentPrecaution {
  type: 'safety' | 'technique' | 'misconception';
  title: LocalizedString;
  content: LocalizedString;
}

export interface ExperimentConfig {
  id: string;
  title: LocalizedString;
  subtitle: LocalizedString;
  grade: GradeLevel;
  curriculumTopic: LocalizedString;
  difficulty: 'Basic' | 'Intermediate' | 'Advanced';
  durationMinutes: number;
  isPremium?: boolean;
  isVirtualLabPreset?: boolean;
  safetyLevel: SafetyLevel;
  safetyWarning?: LocalizedString;
  objectives: LocalizedString[];
  equation: {
    raw: string;
    display: string;
    ionicNet?: string;
    type: LocalizedString;
  };
  tools: ToolItem[];
  reagents: ReagentItem[];
  phenomenaStages: PhenomenonStage[];
  instructions?: InstructionStep[];
  precautions?: ExperimentPrecaution[];
}

export interface TitrationState {
  titrantVolume: number; // mL NaOH added (0 to 50)
  dropSpeed: number; // 0 to 5 drops/sec
  isStirring: boolean;
  currentPh: number;
  indicatorColor: string; // hex or rgba
  isEquivalenceReached: boolean;
  isOverTitrated: boolean;
  history: { v: number; ph: number }[];
}

export interface SodiumWaterState {
  isSodiumAdded: boolean;
  pieceSize: 'small' | 'large';
  temperature: number; // C
  isExploded: boolean;
  hasBurnedYellow: boolean;
  waterPinkIntensity: number; // 0 to 1
  gasVolumeProduced: number; // mL H2
  dartingPos: { x: number; y: number };
}

export interface ElectrolysisState {
  isPowerOn: boolean;
  currentAmps: number; // 0.5 to 3.0 A
  elapsedSeconds: number; // s
  copperMassDeposited: number; // g (Faraday law)
  oxygenVolumeMl: number; // mL O2
  blueFadingRatio: number; // 1 (deep blue) -> 0.1 (pale)
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'system';
  text: string;
  timestamp: number;
  isHint?: boolean;
  revealedAnswer?: boolean;
}

export interface BalanceCheckResult {
  isBalanced: boolean;
  lhsElements: Record<string, number>;
  rhsElements: Record<string, number>;
  mismatches: {
    element: string;
    lhsCount: number;
    rhsCount: number;
    difference: number;
    hint: LocalizedString;
  }[];
  generalFeedback: LocalizedString;
  nextStepPrompt: LocalizedString;
}

export interface QuizQuestion {
  id: string;
  topicId: string;
  experimentId: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question: LocalizedString;
  options: LocalizedString[];
  correctIndex: number;
  explanation: LocalizedString;
  socraticHint: LocalizedString;
}

export interface UserStats {
  completedExperiments: string[];
  totalQuestionsAnswered: number;
  correctAnswersCount: number;
  topicScores: Record<string, { correct: number; total: number }>;
  dailyAiQuestionsCount: number;
  lastAiResetDate: string;
  memeModeEnabled: boolean;
  currentTier: AppTier;
}

// --- Gamification Types ---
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

// --- Curriculum Types ---
// Standardized schema definitions for KHTN 6-12 Virtual Lab & Gamification

export type VerificationStatus = 'draft_ai' | 'needs_teacher' | 'teacher_approved';
export type MatterState = 's' | 'l' | 'g' | 'aq';

export interface ChemicalSpecies {
  formula: string;
  name_vi: string;
  name_en?: string;
  state: MatterState;
  concentration?: string;
  amount?: string;
}

export interface ReactionObservation {
  color_change: string;
  precipitate: string;
  gas: string;
  temperature: string;
  sound_light: string;
  smell: string;
  other: string;
}

export interface AnimationStep {
  t: number;
  text: string;
  visual: string;
}

export interface QuizQuestionDetailed {
  question: string;
  options: [string, string, string, string];
  answer: number; // 0-based index
  why: string;
  hint: string;
}

export interface ChemicalReactionData {
  id: string;
  grade: number; // 8, 9, 10, 11, 12
  level: 1 | 2 | 3 | 4;
  curriculum_ref: string;
  reactants: ChemicalSpecies[];
  products: ChemicalSpecies[];
  conditions: string;
  equation: string;
  ionic_equation?: string;
  reaction_type: string;
  observation: ReactionObservation;
  particle_view: string;
  animation_steps: AnimationStep[];
  explanation: string;
  excess_cases?: string;
  order_matters?: string;
  no_reaction_reason?: string;
  safety_note: string;
  safety_level: SafetyLevel;
  misconceptions: string[];
  quiz: QuizQuestionDetailed[];
  verification_status: VerificationStatus;
  teacher_notes?: string;
}

// Physics Experiment Data Model
export interface PhysicsExperimentData {
  id: string;
  grade: number; // 6, 7, 8, 9, 10, 11, 12
  title: string;
  curriculum_ref: string;
  objectives: string[];
  tools: string[];
  procedureSteps: string[];
  variables: {
    name: string;
    symbol: string;
    unit: string;
    min: number;
    max: number;
    step: number;
    defaultValue: number;
    description: string;
  }[];
  theoreticalFormula: string;
  calculationRules: string;
  realtimeChartConfig: {
    xLabel: string;
    yLabel: string;
    xUnit: string;
    yUnit: string;
  };
  explanation: string;
  misconceptions: string[];
  quiz: QuizQuestionDetailed[];
  verification_status: VerificationStatus;
  teacher_notes?: string;
}

// Biology Experiment Data Model
export interface BiologyExperimentData {
  id: string;
  grade: number; // 6, 7, 8, 9, 10, 11, 12
  title: string;
  curriculum_ref: string;
  objectives: string[];
  apparatus: string[];
  biologicalSamples: string[];
  procedureSteps: string[];
  simulationParameters: {
    name: string;
    unit?: string;
    min?: number;
    max?: number;
    defaultValue: number | string;
    description: string;
  }[];
  microscopicViewDescription: string;
  macroscopicObservations: string;
  biologicalMechanism: string;
  misconceptions: string[];
  quiz: QuizQuestionDetailed[];
  verification_status: VerificationStatus;
  teacher_notes?: string;
}

// Periodic Table Element Data Model
export interface PeriodicElementData {
  atomicNumber: number; // Z
  symbol: string;
  name_vi: string;
  name_iupac: string;
  atomicMass: number; // Rounded per GDPT 2018
  period: number; // Chu kì 1-7
  group: string; // 1A, 2A, 7A, 8A, 1B...
  column?: number; // IUPAC column 1..18
  groupType: 'alpotassium' | 'alkaline_earth' | 'transition' | 'post_transition' | 'metalloid' | 'reactive_nonmetal' | 'halogen' | 'noble_gas';
  electronConfiguration: string;
  commonValences: number[];
  standardState: 'solid' | 'liquid' | 'gas';
  colorAtRoomTemp: string;
  colorAtRoomTemp_en?: string;
  applications: string;
  applications_en?: string;
  verifiedFunFact: string;
  verifiedFunFact_en?: string;
  electronegativity?: number; // Pauling
  atomicRadiusPm?: number;
  verification_status: VerificationStatus;
}
