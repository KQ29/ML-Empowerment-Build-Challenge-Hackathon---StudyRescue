import OpenAI from "openai";
import {
  demoEvaluation,
  demoFinalReport,
  demoKeyConcepts,
  demoQuiz,
  demoRescuePlan,
  demoSimplifiedMaterial
} from "@/lib/demo-data";
import { normalizeEvaluation } from "@/lib/scoring";
import type {
  Evaluation,
  KeyConcept,
  QuizQuestion,
  RescuePlan,
  SimplifiedMaterial,
  Urgency,
  UserAnswers
} from "@/lib/types";

const DEFAULT_MODEL = "gpt-4o-mini";

export function isDemoMode() {
  return !process.env.OPENAI_API_KEY;
}

export function modelName() {
  return process.env.OPENAI_MODEL || DEFAULT_MODEL;
}

type JsonSchema = Record<string, unknown>;

async function callOpenAIJson<T>(
  taskName: string,
  prompt: string,
  schema: JsonSchema,
  fallback: T
): Promise<{ data: T; mode: "openai" | "demo"; warning?: string }> {
  if (isDemoMode()) {
    return { data: fallback, mode: "demo" };
  }

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: modelName(),
      input: [
        {
          role: "system",
          content:
            "You are StudyRescue AI, an exam recovery assistant. Return only valid JSON matching the provided schema. Be concise, practical, and diagnosis-focused."
        },
        { role: "user", content: prompt }
      ],
      text: {
        format: {
          type: "json_schema",
          name: taskName,
          schema,
          strict: true
        }
      },
      temperature: 0.2
    });

    const raw = (response as { output_text?: string }).output_text;
    if (!raw) throw new Error("OpenAI response did not include output_text.");
    return { data: JSON.parse(raw) as T, mode: "openai" };
  } catch (error) {
    return {
      data: fallback,
      mode: "demo",
      warning:
        error instanceof Error
          ? `OpenAI request failed. Demo fallback used: ${error.message}`
          : "OpenAI request failed. Demo fallback used."
    };
  }
}

export async function simplifyMaterial(notes: string) {
  const fallback = {
    simplified: demoSimplifiedMaterial,
    keyConcepts: demoKeyConcepts
  };
  return callOpenAIJson<{
    simplified: SimplifiedMaterial;
    keyConcepts: KeyConcept[];
  }>(
    "studyrescue_simplify",
    `Simplify these confusing study notes and extract exactly five high-impact exam concepts.\n\nNotes:\n${notes}`,
    {
      type: "object",
      properties: {
        simplified: simplifiedSchema,
        keyConcepts: { type: "array", items: keyConceptSchema }
      },
      required: ["simplified", "keyConcepts"],
      additionalProperties: false
    },
    fallback
  );
}

export async function generateQuiz(notes: string, keyConcepts: KeyConcept[]) {
  return callOpenAIJson<{ quiz: QuizQuestion[] }>(
    "studyrescue_generate_quiz",
    `Generate exactly five diagnostic questions that test understanding, not memorisation.\n\nNotes:\n${notes}\n\nKey concepts:\n${JSON.stringify(
      keyConcepts,
      null,
      2
    )}`,
    {
      type: "object",
      properties: {
        quiz: { type: "array", items: quizQuestionSchema }
      },
      required: ["quiz"],
      additionalProperties: false
    },
    { quiz: demoQuiz }
  );
}

export async function evaluateAnswers(
  notes: string,
  quiz: QuizQuestion[],
  answers: UserAnswers
) {
  const fallback = { evaluation: demoEvaluation(quiz, answers) };
  const result = await callOpenAIJson<{ evaluation: Evaluation }>(
    "studyrescue_evaluate_answers",
    `Evaluate the student's answers fairly against the notes and expected answers. Each question is worth 20 marks. Return score out of 100, per-question feedback, weak concepts, mistake type counts, and recommended focus areas.\n\nNotes:\n${notes}\n\nQuiz:\n${JSON.stringify(
      quiz,
      null,
      2
    )}\n\nStudent answers:\n${JSON.stringify(answers, null, 2)}`,
    {
      type: "object",
      properties: {
        evaluation: evaluationSchema
      },
      required: ["evaluation"],
      additionalProperties: false
    },
    fallback
  );

  return {
    ...result,
    data: { evaluation: normalizeEvaluation(result.data.evaluation) }
  };
}

export async function generatePlan(
  notes: string,
  urgency: Urgency,
  weakAreas: string[]
) {
  return callOpenAIJson<{ rescuePlan: RescuePlan }>(
    "studyrescue_generate_plan",
    `Create a personalised exam rescue plan for urgency: ${urgency}.

Rules:
- 24 hours: focus on high-impact concepts, core misunderstandings, and fast retest.
- 3 days: weak-area blocks, practice questions, and revision cycles.
- 7 days: structured recovery with learning, practice, retest, and consolidation.

Notes:
${notes}

Weak areas:
${JSON.stringify(weakAreas, null, 2)}`,
    {
      type: "object",
      properties: {
        rescuePlan: rescuePlanSchema
      },
      required: ["rescuePlan"],
      additionalProperties: false
    },
    { rescuePlan: demoRescuePlan(urgency, weakAreas) }
  );
}

export async function generateReport(input: {
  urgency: Urgency;
  simplified: SimplifiedMaterial;
  keyConcepts: KeyConcept[];
  evaluation: Evaluation;
  rescuePlan: RescuePlan;
}) {
  const report = demoFinalReport(input);
  return { data: { report }, mode: "demo" as const };
}

const keyConceptSchema = {
  type: "object",
  properties: {
    name: { type: "string" },
    whyItMatters: { type: "string" },
    examClue: { type: "string" },
    confidence: { type: "string", enum: ["low", "medium", "high"] }
  },
  required: ["name", "whyItMatters", "examClue", "confidence"],
  additionalProperties: false
};

const simplifiedSchema = {
  type: "object",
  properties: {
    summary: { type: "string" },
    plainEnglishExplanation: { type: "string" },
    studyAnalogy: { type: "string" },
    mustKnowPoints: { type: "array", items: { type: "string" } },
    commonConfusions: { type: "array", items: { type: "string" } },
    quickCheck: { type: "string" }
  },
  required: [
    "summary",
    "plainEnglishExplanation",
    "studyAnalogy",
    "mustKnowPoints",
    "commonConfusions",
    "quickCheck"
  ],
  additionalProperties: false
};

const quizQuestionSchema = {
  type: "object",
  properties: {
    id: { type: "integer" },
    question: { type: "string" },
    targetConcept: { type: "string" },
    expectedAnswer: { type: "string" },
    difficulty: { type: "string", enum: ["easy", "medium", "hard"] }
  },
  required: ["id", "question", "targetConcept", "expectedAnswer", "difficulty"],
  additionalProperties: false
};

const mistakeTypeCountsSchema = {
  type: "object",
  properties: {
    "vocabulary gap": { type: "integer" },
    "concept gap": { type: "integer" },
    "application gap": { type: "integer" },
    "missing detail": { type: "integer" },
    "careless mistake": { type: "integer" }
  },
  required: [
    "vocabulary gap",
    "concept gap",
    "application gap",
    "missing detail",
    "careless mistake"
  ],
  additionalProperties: false
};

const questionFeedbackSchema = {
  type: "object",
  properties: {
    id: { type: "integer" },
    question: { type: "string" },
    targetConcept: { type: "string" },
    expectedAnswer: { type: "string" },
    answer: { type: "string" },
    status: {
      type: "string",
      enum: ["correct", "partially_correct", "incorrect"]
    },
    mistakeType: {
      type: "string",
      enum: [
        "none",
        "vocabulary gap",
        "concept gap",
        "application gap",
        "missing detail",
        "careless mistake"
      ]
    },
    feedback: { type: "string" },
    scoreAwarded: { type: "integer" },
    improvementTip: { type: "string" }
  },
  required: [
    "id",
    "question",
    "targetConcept",
    "expectedAnswer",
    "answer",
    "status",
    "mistakeType",
    "feedback",
    "scoreAwarded",
    "improvementTip"
  ],
  additionalProperties: false
};

const evaluationSchema = {
  type: "object",
  properties: {
    score: { type: "integer" },
    confidenceLevel: { type: "string" },
    overallFeedback: { type: "string" },
    perQuestion: { type: "array", items: questionFeedbackSchema },
    weakConcepts: { type: "array", items: { type: "string" } },
    mistakeTypeCounts: mistakeTypeCountsSchema,
    recommendedFocusAreas: { type: "array", items: { type: "string" } }
  },
  required: [
    "score",
    "confidenceLevel",
    "overallFeedback",
    "perQuestion",
    "weakConcepts",
    "mistakeTypeCounts",
    "recommendedFocusAreas"
  ],
  additionalProperties: false
};

const rescuePlanBlockSchema = {
  type: "object",
  properties: {
    label: { type: "string" },
    duration: { type: "string" },
    focus: { type: "string" },
    activity: { type: "string" },
    successCheck: { type: "string" }
  },
  required: ["label", "duration", "focus", "activity", "successCheck"],
  additionalProperties: false
};

const rescuePlanSchema = {
  type: "object",
  properties: {
    urgency: { type: "string", enum: ["24 hours", "3 days", "7 days"] },
    strategySummary: { type: "string" },
    timeBlocks: { type: "array", items: rescuePlanBlockSchema },
    highImpactConcepts: { type: "array", items: { type: "string" } },
    practiceTasks: { type: "array", items: { type: "string" } },
    retestPlan: { type: "string" },
    panicRules: { type: "array", items: { type: "string" } },
    personalisationNote: { type: "string" },
    recommendedNextAction: { type: "string" }
  },
  required: [
    "urgency",
    "strategySummary",
    "timeBlocks",
    "highImpactConcepts",
    "practiceTasks",
    "retestPlan",
    "panicRules",
    "personalisationNote",
    "recommendedNextAction"
  ],
  additionalProperties: false
};
