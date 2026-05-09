import type {
  Evaluation,
  FinalReport,
  KeyConcept,
  QuizQuestion,
  RescuePlan,
  SimplifiedMaterial,
  Urgency,
  UserAnswers
} from "@/lib/types";
import { evaluateLocally } from "@/lib/scoring";

export const sampleNotes = `Topic: Enzyme kinetics and inhibition

Enzymes lower activation energy and speed up reactions, but they do not change the overall free energy change. The active site binds substrate and forms an enzyme-substrate complex. In Michaelis-Menten kinetics, Vmax is the maximum reaction rate when enzymes are saturated with substrate. Km is the substrate concentration at half Vmax. A lower Km usually means higher apparent substrate affinity.

Competitive inhibitors bind the active site, so adding more substrate can outcompete the inhibitor. Competitive inhibition increases apparent Km but Vmax stays the same. Noncompetitive inhibitors bind somewhere else, change enzyme shape, and reduce the amount of active enzyme. Noncompetitive inhibition lowers Vmax but Km is often unchanged.

I keep mixing up Km and Vmax. I also do not understand why competitive inhibition can be overcome but noncompetitive inhibition cannot. Exam questions often show graphs and ask what changes.`;

export const demoSimplifiedMaterial: SimplifiedMaterial = {
  summary:
    "These notes explain how enzyme reaction rate changes with substrate and how inhibitors change the graph.",
  plainEnglishExplanation:
    "Think of enzymes as workstations. Vmax is the fastest the room can work when every workstation is busy. Km is how much substrate is needed before the room reaches half speed. Competitive inhibitors sit in the same seat as the substrate, so more substrate can crowd them out. Noncompetitive inhibitors disable some workstations, so extra substrate cannot fully repair the lost speed.",
  studyAnalogy:
    "Competitive inhibition is two people trying to use the same chair. Noncompetitive inhibition is removing some chairs from the room.",
  mustKnowPoints: [
    "Vmax means maximum rate when enzyme active sites are saturated.",
    "Km means substrate concentration at half Vmax.",
    "Lower Km usually means higher apparent affinity.",
    "Competitive inhibition increases apparent Km but leaves Vmax unchanged.",
    "Noncompetitive inhibition lowers Vmax because fewer enzymes work effectively."
  ],
  commonConfusions: [
    "Km is not the same thing as Vmax.",
    "Competitive inhibition can be overcome because the substrate competes for the same active site.",
    "Noncompetitive inhibition cannot be fixed by extra substrate because enzyme activity has been reduced."
  ],
  quickCheck:
    "If Vmax is unchanged but Km rises, think competitive inhibition. If Vmax falls, think noncompetitive inhibition."
};

export const demoKeyConcepts: KeyConcept[] = [
  {
    name: "Vmax",
    whyItMatters:
      "It shows the fastest possible reaction rate once enzymes are saturated.",
    examClue: "Look for a plateau on a Michaelis-Menten graph.",
    confidence: "high"
  },
  {
    name: "Km",
    whyItMatters:
      "It estimates how much substrate is needed to reach half of Vmax.",
    examClue: "Lower Km usually means higher apparent substrate affinity.",
    confidence: "high"
  },
  {
    name: "Competitive inhibition",
    whyItMatters:
      "It tests whether students understand active-site competition.",
    examClue: "Km increases, Vmax stays the same, and extra substrate can help.",
    confidence: "high"
  },
  {
    name: "Noncompetitive inhibition",
    whyItMatters:
      "It tests whether students can separate active-site competition from enzyme inactivation.",
    examClue: "Vmax decreases because fewer enzymes work effectively.",
    confidence: "high"
  },
  {
    name: "Graph interpretation",
    whyItMatters:
      "Many exam marks come from linking graph changes to mechanism.",
    examClue: "Explain the graph using saturation, affinity, and enzyme activity.",
    confidence: "medium"
  }
];

export const demoQuiz: QuizQuestion[] = [
  {
    id: 1,
    question:
      "In plain English, what does Vmax tell you about an enzyme-catalysed reaction?",
    targetConcept: "Vmax",
    expectedAnswer:
      "Vmax is the maximum rate of reaction when enzyme active sites are saturated with substrate, so adding more substrate no longer increases the rate much.",
    difficulty: "easy"
  },
  {
    id: 2,
    question: "What does Km represent, and what does a lower Km usually suggest?",
    targetConcept: "Km",
    expectedAnswer:
      "Km is the substrate concentration needed to reach half of Vmax. A lower Km usually suggests higher apparent affinity because less substrate is needed.",
    difficulty: "medium"
  },
  {
    id: 3,
    question:
      "Why can adding more substrate reduce the effect of a competitive inhibitor?",
    targetConcept: "Competitive inhibition",
    expectedAnswer:
      "A competitive inhibitor competes with substrate for the active site, so increasing substrate makes substrate more likely to bind and can overcome the inhibitor.",
    difficulty: "medium"
  },
  {
    id: 4,
    question:
      "A graph shows unchanged Vmax but increased Km after an inhibitor is added. What type of inhibition is most likely, and why?",
    targetConcept: "Graph interpretation",
    expectedAnswer:
      "This is most likely competitive inhibition because the same maximum rate is still possible, but more substrate is needed to reach half Vmax.",
    difficulty: "hard"
  },
  {
    id: 5,
    question:
      "Why does noncompetitive inhibition reduce Vmax even if more substrate is added?",
    targetConcept: "Noncompetitive inhibition",
    expectedAnswer:
      "A noncompetitive inhibitor changes enzyme activity away from the active site, reducing the amount of working enzyme, so extra substrate cannot restore the original maximum rate.",
    difficulty: "hard"
  }
];

export function demoEvaluation(
  quiz: QuizQuestion[] = demoQuiz,
  answers: UserAnswers = {}
): Evaluation {
  return evaluateLocally(quiz, answers);
}

export function demoRescuePlan(
  urgency: Urgency,
  weakAreas: string[] = ["Km", "Graph interpretation", "Noncompetitive inhibition"]
): RescuePlan {
  const focus = weakAreas.length
    ? Array.from(new Set(weakAreas)).slice(0, 5)
    : ["highest-impact concepts", "exam application", "quick retest"];

  if (urgency === "24 hours") {
    return {
      urgency,
      strategySummary:
        "Triage only. Recover the marks most likely to move the score quickly.",
      timeBlocks: [
        {
          label: "Block 1",
          duration: "35 min",
          focus: focus[0],
          activity:
            "Rewrite the concept in one sentence, then explain it from memory without notes.",
          successCheck:
            "You can answer what it is, why it matters, and what exam clue identifies it."
        },
        {
          label: "Block 2",
          duration: "40 min",
          focus: focus.slice(1, 3).join(", ") || focus[0],
          activity:
            "Do three short exam-style prompts and mark them against expected reasoning.",
          successCheck: "Each answer includes a cause-effect link, not just a definition."
        },
        {
          label: "Block 3",
          duration: "20 min",
          focus: "Fast retest",
          activity: "Retake the weakest quiz questions from memory.",
          successCheck: "Any missed answer becomes a two-line correction card."
        }
      ],
      highImpactConcepts: focus.slice(0, 3),
      practiceTasks: [
        "Make one correction card per weak concept.",
        "Answer the two hardest questions without notes.",
        "Use a five-minute final recall check before sleep."
      ],
      retestPlan: "Retest the same five diagnostic questions after the focused blocks.",
      panicRules: [
        "Do not reread everything.",
        "Fix misunderstandings before making new notes.",
        "Use short timed answers to expose remaining gaps."
      ],
      personalisationNote: `Your shortest route is to secure ${focus
        .slice(0, 3)
        .join(", ")}.`,
      recommendedNextAction: `Start with ${focus[0]} and produce one no-notes explanation.`
    };
  }

  if (urgency === "3 days") {
    return {
      urgency,
      strategySummary: "Use one recovery cycle per day: relearn, practise, retest.",
      timeBlocks: [
        {
          label: "Day 1",
          duration: "2 focused sessions",
          focus: focus.slice(0, 2).join(", "),
          activity:
            "Rebuild the weak concepts using plain-English notes and two worked examples.",
          successCheck: "You can teach each concept in under two minutes."
        },
        {
          label: "Day 2",
          duration: "2 focused sessions",
          focus: "Application practice",
          activity:
            "Answer mixed questions that force you to choose which concept applies.",
          successCheck: "You explain why the wrong options are wrong."
        },
        {
          label: "Day 3",
          duration: "1 review + 1 retest",
          focus: "Timed retest",
          activity:
            "Retake the diagnostic, then do a short timed set on the weakest concept.",
          successCheck: "Score improves and mistake counts drop."
        }
      ],
      highImpactConcepts: focus.slice(0, 4),
      practiceTasks: [
        "Create three recall cards per weak area.",
        "Do one mixed mini-quiz per day.",
        "End every session with a no-notes explanation."
      ],
      retestPlan: "Retest at the end of Day 2 and again on Day 3 under time pressure.",
      panicRules: [
        "Alternate learning and testing.",
        "Do not move on until the weak concept survives a no-notes explanation.",
        "Track mistake type, not just score."
      ],
      personalisationNote: `Your plan prioritises ${focus
        .slice(0, 3)
        .join(", ")} because these gaps cost the most marks.`,
      recommendedNextAction: `Schedule Day 1 around ${focus[0]} and one practice set.`
    };
  }

  return {
    urgency,
    strategySummary:
      "Build a full recovery loop: understand, practise, retest, consolidate.",
    timeBlocks: [
      {
        label: "Days 1-2",
        duration: "Foundation",
        focus: focus.slice(0, 2).join(", "),
        activity:
          "Relearn weak concepts and create concise explanation cards.",
        successCheck: "You can explain each card aloud without looking."
      },
      {
        label: "Days 3-4",
        duration: "Practice",
        focus: "Concept application",
        activity:
          "Work through mixed questions and tag each mistake by type.",
        successCheck: "You can identify which concept a question is testing."
      },
      {
        label: "Days 5-6",
        duration: "Timed consolidation",
        focus: "Exam conditions",
        activity:
          "Do short timed sets, then rewrite weak answers using model reasoning.",
        successCheck: "Answers include definitions, mechanisms, and applications."
      },
      {
        label: "Day 7",
        duration: "Final retest",
        focus: "Confidence check",
        activity:
          "Retake the diagnostic and review only the remaining weak points.",
        successCheck: "The same mistake type is not repeated twice."
      }
    ],
    highImpactConcepts: focus,
    practiceTasks: [
      "Build a one-page rescue sheet from weak concepts.",
      "Use spaced retesting across the week.",
      "Keep an error log grouped by mistake type.",
      "Finish with a timed mixed quiz."
    ],
    retestPlan: "Retest on Days 3, 5, and 7 using the same concept tags.",
    panicRules: [
      "Use the first two days to repair understanding, not to memorise everything.",
      "Practise retrieval before rereading.",
      "Review errors by pattern so the same gap does not return."
    ],
    personalisationNote: `The seven-day route gives enough time to rebuild ${focus
      .slice(0, 3)
      .join(", ")} and consolidate them with retesting.`,
    recommendedNextAction: `Create a one-page rescue sheet starting with ${focus[0]}.`
  };
}

export function demoFinalReport(input: {
  urgency: Urgency;
  simplified: SimplifiedMaterial;
  keyConcepts: KeyConcept[];
  evaluation: Evaluation;
  rescuePlan: RescuePlan;
}): FinalReport {
  return {
    title: "Study Rescue Report",
    executiveSummary: `Diagnostic score ${input.evaluation.score}/100. The recovery plan prioritises ${input.evaluation.recommendedFocusAreas
      .slice(0, 3)
      .join(", ")}.`,
    simplifiedSummary: input.simplified.plainEnglishExplanation,
    aiExplanation: input.simplified.plainEnglishExplanation,
    whyThisMatters: buildWhyThisMatters(input.keyConcepts, input.evaluation.weakConcepts),
    keyConcepts: input.keyConcepts.map((concept) => concept.name),
    score: input.evaluation.score,
    confidenceLevel: input.evaluation.confidenceLevel,
    weakAreas: input.evaluation.weakConcepts,
    mistakeTypeCounts: input.evaluation.mistakeTypeCounts,
    rescuePlan: input.rescuePlan,
    recommendedNextAction: input.rescuePlan.recommendedNextAction
  };
}

function buildWhyThisMatters(keyConcepts: KeyConcept[], weakAreas: string[]) {
  const weakSet = new Set(weakAreas);
  const priorityConcepts = keyConcepts.filter((concept) => weakSet.has(concept.name));
  const conceptsToExplain = priorityConcepts.length ? priorityConcepts : keyConcepts.slice(0, 3);
  const reasons = conceptsToExplain.map(
    (concept) => `${concept.name}: ${concept.whyItMatters}`
  );

  return reasons.length
    ? reasons.join(" ")
    : "These concepts matter because they are the highest-impact ideas for turning confusion into marks under exam pressure.";
}
