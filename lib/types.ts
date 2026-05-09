export type Urgency = "24 hours" | "3 days" | "7 days";

export type Difficulty = "easy" | "medium" | "hard";

export type QuizStatus = "correct" | "partially_correct" | "incorrect";

export type MistakeType =
  | "vocabulary gap"
  | "concept gap"
  | "application gap"
  | "missing detail"
  | "careless mistake";

export type Confidence = "low" | "medium" | "high";

export type KeyConcept = {
  name: string;
  whyItMatters: string;
  examClue: string;
  confidence: Confidence;
};

export type SimplifiedMaterial = {
  summary: string;
  plainEnglishExplanation: string;
  studyAnalogy: string;
  mustKnowPoints: string[];
  commonConfusions: string[];
  quickCheck: string;
};

export type QuizQuestion = {
  id: number;
  question: string;
  targetConcept: string;
  expectedAnswer: string;
  difficulty: Difficulty;
};

export type UserAnswers = Record<number, string>;

export type QuestionFeedback = {
  id: number;
  question: string;
  targetConcept: string;
  expectedAnswer: string;
  answer: string;
  status: QuizStatus;
  mistakeType: MistakeType | "none";
  feedback: string;
  scoreAwarded: number;
  improvementTip: string;
};

export type MistakeTypeCounts = Record<MistakeType, number>;

export type Evaluation = {
  score: number;
  confidenceLevel: string;
  overallFeedback: string;
  perQuestion: QuestionFeedback[];
  weakConcepts: string[];
  mistakeTypeCounts: MistakeTypeCounts;
  recommendedFocusAreas: string[];
};

export type RescuePlanBlock = {
  label: string;
  duration: string;
  focus: string;
  activity: string;
  successCheck: string;
};

export type RescuePlan = {
  urgency: Urgency;
  strategySummary: string;
  timeBlocks: RescuePlanBlock[];
  highImpactConcepts: string[];
  practiceTasks: string[];
  retestPlan: string;
  panicRules: string[];
  personalisationNote: string;
  recommendedNextAction: string;
};

export type FinalReport = {
  title: string;
  executiveSummary: string;
  simplifiedSummary: string;
  aiExplanation: string;
  whyThisMatters: string;
  keyConcepts: string[];
  score: number;
  confidenceLevel: string;
  weakAreas: string[];
  mistakeTypeCounts: MistakeTypeCounts;
  rescuePlan: RescuePlan;
  recommendedNextAction: string;
};

export type RescueAction =
  | "simplify"
  | "generateQuiz"
  | "evaluateAnswers"
  | "generatePlan"
  | "generateReport";

export type RescueApiResponse =
  | {
      ok: true;
      mode: "openai" | "demo";
      data: unknown;
      warning?: string;
    }
  | {
      ok: false;
      mode: "openai" | "demo";
      error: string;
    };
