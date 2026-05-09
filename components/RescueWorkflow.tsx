"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  Loader2,
  Sparkles
} from "lucide-react";
import { Dashboard } from "@/components/Dashboard";
import { FinalReport } from "@/components/FinalReport";
import { NotesInput } from "@/components/NotesInput";
import { ProgressStepper } from "@/components/ProgressStepper";
import { QuizCard } from "@/components/QuizCard";
import { RescuePlan } from "@/components/RescuePlan";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { difficultyBadgeVariant } from "@/lib/badges";
import type {
  Evaluation,
  FinalReport as FinalReportType,
  KeyConcept,
  QuizQuestion,
  RescueApiResponse,
  RescuePlan as RescuePlanType,
  SimplifiedMaterial,
  Urgency,
  UserAnswers
} from "@/lib/types";

type LoadingAction =
  | "simplify"
  | "generateQuiz"
  | "evaluateAnswers"
  | "generatePlan"
  | "generateReport"
  | null;

type StepStatus = {
  label: string;
  title: string;
  description: string;
  complete: boolean;
  locked: boolean;
  summary: string;
};

const urgencyOptions: Urgency[] = ["24 hours", "3 days", "7 days"];

export function RescueWorkflow() {
  const [activeStep, setActiveStep] = useState(0);
  const [notes, setNotes] = useState("");
  const [urgency, setUrgency] = useState<Urgency>("3 days");
  const [simplified, setSimplified] = useState<SimplifiedMaterial | null>(null);
  const [keyConcepts, setKeyConcepts] = useState<KeyConcept[]>([]);
  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<UserAnswers>({});
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [rescuePlan, setRescuePlan] = useState<RescuePlanType | null>(null);
  const [report, setReport] = useState<FinalReportType | null>(null);
  const [loading, setLoading] = useState<LoadingAction>(null);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"openai" | "demo">("demo");
  const [warning, setWarning] = useState("");

  const answersComplete =
    quiz.length === 5 && quiz.every((item) => answers[item.id]?.trim());

  const steps = useMemo<StepStatus[]>(() => {
    const notesComplete = Boolean(notes.trim());
    const simplifiedComplete = Boolean(simplified);
    const quizComplete = quiz.length === 5;
    const evaluationComplete = Boolean(evaluation);
    const planComplete = Boolean(rescuePlan);
    const reportComplete = Boolean(report);

    return [
      {
        label: "Notes",
        title: "Paste confusing lecture notes",
        description: "Start with the material that currently feels unclear.",
        complete: notesComplete,
        locked: false,
        summary: notesComplete
          ? `${notes.trim().length.toLocaleString()} characters added`
          : "Add notes to unlock the session"
      },
      {
        label: "Urgency",
        title: "Choose exam urgency",
        description: "Set how aggressive the recovery plan should be.",
        complete: notesComplete,
        locked: !notesComplete,
        summary: notesComplete ? urgency : "Locked until notes are added"
      },
      {
        label: "Simplify",
        title: "Simplify material",
        description: "Generate a plain-English explanation and key concepts.",
        complete: simplifiedComplete,
        locked: !notesComplete,
        summary: simplifiedComplete
          ? `${keyConcepts.length} key concepts extracted`
          : "Run simplification"
      },
      {
        label: "Quiz",
        title: "Generate diagnostic quiz",
        description: "Create five questions that test understanding.",
        complete: quizComplete,
        locked: !simplifiedComplete,
        summary: quizComplete ? "5 questions ready" : "Locked until material is simplified"
      },
      {
        label: "Answers",
        title: "Answer quiz",
        description: "Respond in your own words to expose real gaps.",
        complete: answersComplete,
        locked: !quizComplete,
        summary: quizComplete
          ? `${Object.values(answers).filter((answer) => answer.trim()).length}/5 answered`
          : "Locked until quiz is ready"
      },
      {
        label: "Analyse",
        title: "Analyse answers",
        description: "Score answers and classify mistake patterns.",
        complete: evaluationComplete,
        locked: !answersComplete,
        summary: evaluationComplete
          ? `${evaluation?.score}/100 diagnostic score`
          : "Locked until all answers are complete"
      },
      {
        label: "Dashboard",
        title: "Learning gap dashboard",
        description: "Review score, weak concepts, and mistake breakdown.",
        complete: evaluationComplete,
        locked: !evaluationComplete,
        summary: evaluationComplete ? "Gap dashboard ready" : "Locked until analysis finishes"
      },
      {
        label: "Plan",
        title: "Rescue plan",
        description: "Generate a personalised plan for your urgency window.",
        complete: planComplete,
        locked: !evaluationComplete,
        summary: planComplete
          ? `${rescuePlan?.urgency} plan created`
          : "Locked until dashboard is ready"
      },
      {
        label: "Report",
        title: "Final report",
        description: "Create a polished Study Rescue Report.",
        complete: reportComplete,
        locked: !planComplete,
        summary: reportComplete ? "Report ready for screenshots" : "Locked until plan is created"
      }
    ];
  }, [
    answers,
    answersComplete,
    evaluation,
    keyConcepts.length,
    notes,
    quiz.length,
    report,
    rescuePlan,
    simplified,
    urgency
  ]);

  const progressSteps = steps.map((step, index) => ({
    label: step.label,
    complete: step.complete,
    active: index === activeStep,
    locked: step.locked
  }));

  async function callApi<T>(
    action: LoadingAction,
    payload: Record<string, unknown>
  ) {
    if (!action) return null;
    setLoading(action);
    setError("");
    setWarning("");
    try {
      const response = await fetch("/api/rescue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...payload })
      });
      const json = (await response.json()) as RescueApiResponse;
      if (!json.ok) throw new Error(json.error);
      setMode(json.mode);
      if (json.warning) setWarning(json.warning);
      return json.data as T;
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Something went wrong. Try the step again."
      );
      return null;
    } finally {
      setLoading(null);
    }
  }

  function resetAfterNotes(value: string) {
    setNotes(value);
    setSimplified(null);
    setKeyConcepts([]);
    setQuiz([]);
    setAnswers({});
    setEvaluation(null);
    setRescuePlan(null);
    setReport(null);
    setActiveStep(0);
    setError("");
    setWarning("");
  }

  function restartSession() {
    setActiveStep(0);
    setNotes("");
    setUrgency("3 days");
    setSimplified(null);
    setKeyConcepts([]);
    setQuiz([]);
    setAnswers({});
    setEvaluation(null);
    setRescuePlan(null);
    setReport(null);
    setError("");
    setWarning("");
    setMode("demo");
  }

  function goToStep(index: number) {
    if (steps[index]?.locked) return;
    setActiveStep(index);
    setError("");
  }

  function goNext() {
    const nextIndex = Math.min(activeStep + 1, steps.length - 1);
    if (!steps[nextIndex]?.locked) {
      setActiveStep(nextIndex);
      setError("");
      return;
    }
    setError("Complete the current step before moving forward.");
  }

  function goBack() {
    setActiveStep((current) => Math.max(current - 1, 0));
    setError("");
  }

  async function handleSimplify() {
    if (!notes.trim()) {
      setError("Paste notes first so StudyRescue AI has material to diagnose.");
      return;
    }
    const data = await callApi<{
      simplified: SimplifiedMaterial;
      keyConcepts: KeyConcept[];
    }>("simplify", { notes });
    if (!data) return;
    setSimplified(data.simplified);
    setKeyConcepts(data.keyConcepts.slice(0, 5));
    setQuiz([]);
    setAnswers({});
    setEvaluation(null);
    setRescuePlan(null);
    setReport(null);
  }

  async function handleGenerateQuiz() {
    if (!notes.trim()) {
      setError("Paste notes before generating a quiz.");
      return;
    }
    const data = await callApi<{ quiz: QuizQuestion[] }>("generateQuiz", {
      notes,
      keyConcepts
    });
    if (!data) return;
    setQuiz(data.quiz.slice(0, 5));
    setAnswers({});
    setEvaluation(null);
    setRescuePlan(null);
    setReport(null);
  }

  async function handleEvaluate() {
    const missing = quiz.filter((item) => !answers[item.id]?.trim());
    if (missing.length) {
      setError(
        `Answer every quiz question before analysis. Missing: ${missing
          .map((item) => `Q${item.id}`)
          .join(", ")}.`
      );
      return;
    }
    const data = await callApi<{ evaluation: Evaluation }>("evaluateAnswers", {
      notes,
      quiz,
      answers
    });
    if (!data) return;
    setEvaluation(data.evaluation);
    setRescuePlan(null);
    setReport(null);
  }

  async function handlePlan() {
    if (!evaluation) return;
    const data = await callApi<{ rescuePlan: RescuePlanType }>("generatePlan", {
      notes,
      urgency,
      weakAreas: evaluation.weakConcepts
    });
    if (!data) return;
    setRescuePlan(data.rescuePlan);
    setReport(null);
  }

  async function handleReport() {
    if (!simplified || !evaluation || !rescuePlan) return;
    const data = await callApi<{ report: FinalReportType }>("generateReport", {
      urgency,
      simplified,
      keyConcepts,
      evaluation,
      rescuePlan
    });
    if (!data) return;
    setReport(data.report);
  }

  return (
    <section className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
            Rescue workspace
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-normal text-slate-950">
            Run a guided StudyRescue session
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Complete one step at a time. StudyRescue keeps finished work compact
            so the current decision stays clear.
          </p>
        </div>
        <Badge variant={mode === "openai" ? "emerald" : "amber"}>
          {mode === "openai" ? "AI mode" : "Demo mode"}
        </Badge>
      </div>

      <ProgressStepper steps={progressSteps} />

      {error ? (
        <div className="flex items-start gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}
      {warning ? (
        <div className="flex items-start gap-3 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          API fallback used. The demo pipeline is still complete and stable.
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <StepRail steps={steps} activeStep={activeStep} onSelect={goToStep} />

        <div className="space-y-5">
          <div className="flex flex-col gap-3 rounded-lg border bg-white p-5 shadow-soft sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-normal text-slate-950">
                {steps[activeStep].title}
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                {steps[activeStep].description}
              </p>
            </div>
            <Badge variant="blue">Step {activeStep + 1} of 9</Badge>
          </div>
          {renderActiveStep()}
          <WizardNavigation
            activeStep={activeStep}
            isLastStep={activeStep === steps.length - 1}
            nextDisabled={steps[Math.min(activeStep + 1, steps.length - 1)]?.locked}
            onBack={goBack}
            onNext={goNext}
          />
        </div>
      </div>
    </section>
  );

  function renderActiveStep() {
    if (activeStep === 0) {
      return (
        <NotesInput
          notes={notes}
          onChange={resetAfterNotes}
          onSample={resetAfterNotes}
        />
      );
    }

    if (activeStep === 1) {
      return (
        <div className="grid gap-3">
          {urgencyOptions.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setUrgency(option);
                setRescuePlan(null);
                setReport(null);
              }}
              className={`rounded-md border p-4 text-left transition ${
                urgency === option
                  ? "border-blue-600 bg-blue-50 text-blue-950"
                  : "bg-white hover:bg-slate-50"
              }`}
            >
              <span className="font-semibold">{option}</span>
              <span className="mt-1 block text-sm leading-6 text-slate-600">
                {urgencyCopy[option]}
              </span>
            </button>
          ))}
        </div>
      );
    }

    if (activeStep === 2) {
      return (
        <div className="space-y-5">
          <Button
            type="button"
            onClick={handleSimplify}
            disabled={loading !== null}
            className="gap-2"
          >
            {loading === "simplify" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Simplify material
          </Button>
          {simplified ? (
            <SimplifiedSummary simplified={simplified} keyConcepts={keyConcepts} />
          ) : (
            <EmptyState copy="Your simplified explanation and concepts will appear here." />
          )}
        </div>
      );
    }

    if (activeStep === 3) {
      return (
        <div className="space-y-5">
          <Button
            type="button"
            onClick={handleGenerateQuiz}
            disabled={loading !== null}
            className="gap-2"
          >
            {loading === "generateQuiz" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
            Generate quiz
          </Button>
          {quiz.length ? (
            <div className="grid gap-3">
              {quiz.map((question) => (
                <div key={question.id} className="rounded-md border bg-slate-50 p-4">
                  <div className="mb-2 flex flex-wrap gap-2">
                    <Badge variant="blue">Q{question.id}</Badge>
                    <Badge variant="outline">{question.targetConcept}</Badge>
                    <Badge variant={difficultyBadgeVariant(question.difficulty)}>
                      {question.difficulty}
                    </Badge>
                  </div>
                  <p className="text-sm font-medium leading-6 text-slate-900">
                    {question.question}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState copy="Generate the diagnostic quiz after simplification." />
          )}
        </div>
      );
    }

    if (activeStep === 4) {
      return (
        <QuizCard
          quiz={quiz}
          answers={answers}
          onAnswerChange={(id, value) => {
            setAnswers((current) => ({ ...current, [id]: value }));
            setEvaluation(null);
            setRescuePlan(null);
            setReport(null);
          }}
        />
      );
    }

    if (activeStep === 5) {
      return (
        <div className="space-y-5">
          <div className="rounded-md border bg-slate-50 p-4 text-sm leading-6 text-slate-600">
            You have answered {Object.values(answers).filter((answer) => answer.trim()).length}
            /5 questions. The analysis will score each answer, identify weak
            concepts, and classify mistake types.
          </div>
          <Button
            type="button"
            onClick={handleEvaluate}
            disabled={loading !== null || !answersComplete}
            className="gap-2"
          >
            {loading === "evaluateAnswers" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Analyse answers
          </Button>
          {evaluation ? (
            <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900">
              Analysis complete: {evaluation.score}/100. Continue to the
              dashboard to review the gap pattern.
            </div>
          ) : null}
        </div>
      );
    }

    if (activeStep === 6 && evaluation) {
      return <Dashboard evaluation={evaluation} urgency={urgency} />;
    }

    if (activeStep === 7) {
      return (
        <div className="space-y-5">
          <Button
            type="button"
            onClick={handlePlan}
            disabled={loading !== null || !evaluation}
            className="gap-2"
          >
            {loading === "generatePlan" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
            Generate rescue plan
          </Button>
          {rescuePlan ? (
            <RescuePlan plan={rescuePlan} />
          ) : (
            <EmptyState copy="Generate a plan once the dashboard is ready." />
          )}
        </div>
      );
    }

    if (activeStep === 8) {
      return (
        <div className="space-y-5">
          <Button
            type="button"
            onClick={handleReport}
            disabled={loading !== null || !rescuePlan}
            className="gap-2"
          >
            {loading === "generateReport" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Generate final report
          </Button>
          {report ? (
            <>
              <FinalReport report={report} />
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={restartSession}
                  className="gap-2"
                >
                  Restart session
                </Button>
              </div>
            </>
          ) : (
            <EmptyState copy="Your screenshot-ready Study Rescue Report will appear here." />
          )}
        </div>
      );
    }

    return <EmptyState copy="Complete the previous step to unlock this section." />;
  }
}

function StepRail({
  steps,
  activeStep,
  onSelect
}: {
  steps: StepStatus[];
  activeStep: number;
  onSelect: (index: number) => void;
}) {
  return (
    <aside className="space-y-3">
      {steps.map((step, index) => (
        <button
          key={step.label}
          type="button"
          disabled={step.locked}
          onClick={() => onSelect(index)}
          className={`w-full rounded-lg border p-4 text-left transition ${
            index === activeStep
              ? "border-blue-600 bg-blue-50 shadow-sm"
              : step.complete
                ? "bg-white hover:bg-slate-50"
                : step.locked
                  ? "cursor-not-allowed bg-slate-50 opacity-70"
                  : "bg-white hover:bg-slate-50"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-950">
              {index + 1}. {step.label}
            </p>
            {step.complete ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            ) : step.locked ? (
              <Lock className="h-4 w-4 text-slate-400" />
            ) : (
              <span className="h-2 w-2 rounded-full bg-blue-500" />
            )}
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-500">{step.summary}</p>
        </button>
      ))}
    </aside>
  );
}

function WizardNavigation({
  activeStep,
  isLastStep,
  nextDisabled,
  onBack,
  onNext
}: {
  activeStep: number;
  isLastStep: boolean;
  nextDisabled: boolean;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border bg-white p-4">
      <Button
        type="button"
        variant="outline"
        onClick={onBack}
        disabled={activeStep === 0}
        className="gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Button>
      {!isLastStep ? (
        <Button
          type="button"
          onClick={onNext}
          disabled={nextDisabled}
          className="gap-2"
        >
          Next
          <ArrowRight className="h-4 w-4" />
        </Button>
      ) : null}
    </div>
  );
}

function SimplifiedSummary({
  simplified,
  keyConcepts
}: {
  simplified: SimplifiedMaterial;
  keyConcepts: KeyConcept[];
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
      <div className="space-y-4 text-sm leading-6 text-slate-700">
        <p className="rounded-md border bg-slate-50 p-4">
          {simplified.plainEnglishExplanation}
        </p>
        <div>
          <h3 className="font-semibold text-slate-950">Must-know points</h3>
          <ul className="mt-2 space-y-1">
            {simplified.mustKnowPoints.map((point) => (
              <li key={point}>- {point}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="space-y-3">
        {keyConcepts.map((concept) => (
          <div key={concept.name} className="rounded-md border bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-slate-950">{concept.name}</h3>
              <Badge variant="outline">{concept.confidence}</Badge>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {concept.whyItMatters}
            </p>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Exam clue: {concept.examClue}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState({ copy }: { copy: string }) {
  return (
    <div className="rounded-md border border-dashed bg-slate-50 p-5 text-sm text-slate-500">
      {copy}
    </div>
  );
}

const urgencyCopy: Record<Urgency, string> = {
  "24 hours":
    "Triage only: high-impact concepts, core misunderstandings, fast retest.",
  "3 days": "Recovery cycles: weak areas, practice questions, revision blocks.",
  "7 days": "Structured repair: learning, practice, retest, consolidation."
};
