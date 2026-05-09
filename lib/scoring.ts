import type {
  Evaluation,
  MistakeType,
  MistakeTypeCounts,
  QuizQuestion,
  QuestionFeedback,
  UserAnswers
} from "@/lib/types";

export const mistakeTypes: MistakeType[] = [
  "vocabulary gap",
  "concept gap",
  "application gap",
  "missing detail",
  "careless mistake"
];

const stopWords = new Set([
  "about",
  "after",
  "also",
  "because",
  "before",
  "between",
  "could",
  "does",
  "during",
  "each",
  "from",
  "have",
  "into",
  "more",
  "most",
  "only",
  "that",
  "their",
  "then",
  "there",
  "these",
  "they",
  "this",
  "through",
  "when",
  "where",
  "which",
  "with",
  "would"
]);

const statusPoints = {
  correct: 20,
  partially_correct: 10,
  incorrect: 0
};

export function emptyMistakeTypeCounts(): MistakeTypeCounts {
  return {
    "vocabulary gap": 0,
    "concept gap": 0,
    "application gap": 0,
    "missing detail": 0,
    "careless mistake": 0
  };
}

export function cleanText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

export function tokenize(value: string) {
  const words = value.toLowerCase().match(/[a-z][a-z0-9-]{2,}/g) ?? [];
  return new Set(words.filter((word) => !stopWords.has(word)));
}

export function confidenceFromScore(score: number, answered = 5) {
  if (answered < 5) return "Low - incomplete answer set";
  if (score >= 80) return "High - ready for targeted practice";
  if (score >= 60) return "Medium - useful signal with clear gaps";
  return "Low - major recovery focus needed";
}

export function dominantMistakeType(counts: MistakeTypeCounts) {
  const entries = Object.entries(counts) as Array<[MistakeType, number]>;
  const [mistakeType, count] = entries.reduce((best, current) =>
    current[1] > best[1] ? current : best
  );
  return count > 0 ? mistakeType : "none";
}

export function inferMistakeType(
  answer: string,
  expectedAnswer: string,
  difficulty: string,
  targetConcept: string
): MistakeType {
  const answerTokens = tokenize(answer);
  const expectedTokens = tokenize(expectedAnswer);
  const conceptTokens = tokenize(targetConcept);

  if (!cleanText(answer)) return "missing detail";
  if (answerTokens.size <= 4) return "missing detail";
  if (conceptTokens.size > 0 && !hasIntersection(answerTokens, conceptTokens)) {
    return "vocabulary gap";
  }
  const overlap = intersectionSize(answerTokens, expectedTokens);
  if (difficulty === "hard" && overlap > 0) return "application gap";
  if (overlap <= 1) return "concept gap";
  return "missing detail";
}

export function evaluateLocally(
  quiz: QuizQuestion[],
  answers: UserAnswers
): Evaluation {
  const perQuestion: QuestionFeedback[] = quiz.map((question) => {
    const answer = cleanText(answers[question.id] ?? "");
    const answerTokens = tokenize(answer);
    const expectedTokens = tokenize(question.expectedAnswer);
    const conceptTokens = tokenize(question.targetConcept);
    const overlapRatio =
      expectedTokens.size === 0
        ? 0
        : intersectionSize(answerTokens, expectedTokens) / expectedTokens.size;
    const conceptHit =
      conceptTokens.size === 0 || hasIntersection(answerTokens, conceptTokens);
    const hasReasoning = answerTokens.size >= 10;

    let status: QuestionFeedback["status"] = "incorrect";
    if (answer && overlapRatio >= 0.42 && conceptHit) {
      status = "correct";
    } else if (answer && (overlapRatio >= 0.18 || (conceptHit && hasReasoning))) {
      status = "partially_correct";
    }

    const mistakeType =
      status === "correct"
        ? "none"
        : inferMistakeType(
            answer,
            question.expectedAnswer,
            question.difficulty,
            question.targetConcept
          );

    return {
      id: question.id,
      question: question.question,
      targetConcept: question.targetConcept,
      expectedAnswer: question.expectedAnswer,
      answer,
      status,
      mistakeType,
      feedback: feedbackForStatus(status),
      scoreAwarded: statusPoints[status],
      improvementTip: improvementTipForStatus(status, question.targetConcept)
    };
  });

  return normalizeEvaluation({
    score: perQuestion.reduce((total, item) => total + item.scoreAwarded, 0),
    confidenceLevel: "",
    overallFeedback: "",
    perQuestion,
    weakConcepts: [],
    mistakeTypeCounts: emptyMistakeTypeCounts(),
    recommendedFocusAreas: []
  });
}

export function normalizeEvaluation(evaluation: Evaluation): Evaluation {
  const perQuestion = evaluation.perQuestion.map((item) => ({
    ...item,
    scoreAwarded: statusPoints[item.status],
    mistakeType: item.status === "correct" ? "none" : item.mistakeType
  }));
  const score = clampScore(
    perQuestion.reduce((total, item) => total + item.scoreAwarded, 0)
  );
  const mistakeTypeCounts = emptyMistakeTypeCounts();
  const weakConcepts: string[] = [];

  perQuestion.forEach((item) => {
    if (item.status !== "correct") {
      if (item.mistakeType !== "none") {
        mistakeTypeCounts[item.mistakeType] += 1;
      }
      if (item.targetConcept && !weakConcepts.includes(item.targetConcept)) {
        weakConcepts.push(item.targetConcept);
      }
    }
  });

  const focusAreas =
    evaluation.recommendedFocusAreas.length > 0
      ? evaluation.recommendedFocusAreas
      : weakConcepts.slice(0, 3);

  return {
    ...evaluation,
    score,
    confidenceLevel: confidenceFromScore(
      score,
      perQuestion.filter((item) => item.answer).length
    ),
    overallFeedback:
      evaluation.overallFeedback || overallFeedback(score, weakConcepts),
    perQuestion,
    weakConcepts:
      evaluation.weakConcepts.length > 0 ? evaluation.weakConcepts : weakConcepts,
    mistakeTypeCounts,
    recommendedFocusAreas:
      focusAreas.length > 0
        ? focusAreas.slice(0, 3)
        : ["Timed mixed practice", "Exam wording", "Final confidence check"]
  };
}

function clampScore(score: number) {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function hasIntersection(a: Set<string>, b: Set<string>) {
  return intersectionSize(a, b) > 0;
}

function intersectionSize(a: Set<string>, b: Set<string>) {
  let count = 0;
  a.forEach((value) => {
    if (b.has(value)) count += 1;
  });
  return count;
}

function feedbackForStatus(status: QuestionFeedback["status"]) {
  if (status === "correct") {
    return "Strong answer. It names the key idea and explains why it matters.";
  }
  if (status === "partially_correct") {
    return "Partly there. The answer shows some understanding but misses a key link or detail.";
  }
  return "This answer does not yet show secure understanding of the target concept.";
}

function improvementTipForStatus(
  status: QuestionFeedback["status"],
  targetConcept: string
) {
  if (status === "correct") {
    return "Move to timed practice so you can apply this under exam pressure.";
  }
  if (status === "partially_correct") {
    return `Add the missing cause-effect explanation for ${targetConcept}.`;
  }
  return `Relearn ${targetConcept} from a plain-English example, then retry.`;
}

function overallFeedback(score: number, weakConcepts: string[]) {
  if (score >= 80) {
    return "You have a solid base. Protect marks with targeted practice and a quick retest.";
  }
  if (score >= 55) {
    return "You understand parts of the material, and the gaps are specific enough to recover quickly.";
  }
  if (weakConcepts.length > 0) {
    return "The diagnostic shows recoverable confusion. Fix the weakest concepts before adding more notes.";
  }
  return "The diagnostic needs fuller answers before it can separate knowledge gaps from missing detail.";
}
