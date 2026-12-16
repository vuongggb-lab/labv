// src/types/curriculum.ts
// Standardized schema definitions for KHTN 6-12 Virtual Lab & Gamification

export type VerificationStatus = 'draft_ai' | 'needs_teacher' | 'teacher_approved';
export type MatterState = 's' | 'l' | 'g' | 'aq';
export type SafetyLevel = 1 | 2 | 3 | 4;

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
  groupType: 'alkali' | 'alkaline_earth' | 'transition' | 'post_transition' | 'metalloid' | 'reactive_nonmetal' | 'halogen' | 'noble_gas';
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

