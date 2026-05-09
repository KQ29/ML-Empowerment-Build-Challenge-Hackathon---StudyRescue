import { NextResponse } from "next/server";
import {
  evaluateAnswers,
  generatePlan,
  generateQuiz,
  generateReport,
  simplifyMaterial
} from "@/lib/ai";
import type {
  Evaluation,
  KeyConcept,
  QuizQuestion,
  RescueAction,
  RescuePlan,
  SimplifiedMaterial,
  Urgency,
  UserAnswers
} from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action?: RescueAction;
      notes?: string;
      urgency?: Urgency;
      keyConcepts?: KeyConcept[];
      quiz?: QuizQuestion[];
      answers?: UserAnswers;
      weakAreas?: string[];
      simplified?: SimplifiedMaterial;
      evaluation?: Evaluation;
      rescuePlan?: RescuePlan;
    };

    if (!body.action) {
      return NextResponse.json(
        { ok: false, mode: "demo", error: "Missing action." },
        { status: 400 }
      );
    }

    if (body.action !== "generateReport" && !body.notes?.trim()) {
      return NextResponse.json(
        { ok: false, mode: "demo", error: "Paste notes before running this step." },
        { status: 400 }
      );
    }

    let result:
      | Awaited<ReturnType<typeof simplifyMaterial>>
      | Awaited<ReturnType<typeof generateQuiz>>
      | Awaited<ReturnType<typeof evaluateAnswers>>
      | Awaited<ReturnType<typeof generatePlan>>
      | Awaited<ReturnType<typeof generateReport>>;

    if (body.action === "simplify") {
      result = await simplifyMaterial(body.notes ?? "");
    } else if (body.action === "generateQuiz") {
      result = await generateQuiz(body.notes ?? "", body.keyConcepts ?? []);
    } else if (body.action === "evaluateAnswers") {
      result = await evaluateAnswers(
        body.notes ?? "",
        body.quiz ?? [],
        body.answers ?? {}
      );
    } else if (body.action === "generatePlan") {
      result = await generatePlan(
        body.notes ?? "",
        body.urgency ?? "3 days",
        body.weakAreas ?? []
      );
    } else {
      if (
        !body.simplified ||
        !body.keyConcepts ||
        !body.evaluation ||
        !body.rescuePlan
      ) {
        return NextResponse.json(
          { ok: false, mode: "demo", error: "Report data is incomplete." },
          { status: 400 }
        );
      }
      result = await generateReport({
        urgency: body.urgency ?? "3 days",
        simplified: body.simplified,
        keyConcepts: body.keyConcepts,
        evaluation: body.evaluation,
        rescuePlan: body.rescuePlan
      });
    }

    return NextResponse.json({
      ok: true,
      mode: result.mode,
      data: result.data,
      warning: "warning" in result ? result.warning : undefined
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        mode: "demo",
        error:
          error instanceof Error
            ? error.message
            : "Unexpected StudyRescue API error."
      },
      { status: 500 }
    );
  }
}

