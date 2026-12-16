// src/types/index.ts

export type Language = 'vi' | 'en';
export type AppTier = 'standard' | 'premium';
export type GradeLevel = '10' | '11' | '12' | 'University';
export type SafetyLevel = 'safe' | 'caution' | 'danger';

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
