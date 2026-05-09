import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  ClipboardCheck,
  TimerReset
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function Hero() {
  return (
    <section className="mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-between px-4 py-6 sm:px-6 lg:px-8">
      <nav className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-950 text-white">
            SR
          </div>
          StudyRescue AI
        </div>
        <Badge variant="blue">Hackathon MVP</Badge>
      </nav>

      <div className="grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <Badge variant="emerald" className="mb-5">
            AI-powered study recovery
          </Badge>
          <h1 className="max-w-4xl text-balance text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl lg:text-7xl">
            StudyRescue AI
          </h1>
          <p className="mt-5 max-w-2xl text-balance text-xl leading-8 text-slate-600">
            Turn exam panic into a personalised recovery plan.
          </p>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
            Paste confusing notes, diagnose what you actually misunderstand,
            and generate a 24-hour, 3-day, or 7-day revision plan built around
            your weak concepts.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/app"
              className={cn(buttonVariants({ size: "lg" }), "gap-2")}
            >
              Start rescue session
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#report-flow-preview"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              See report flow
            </a>
          </div>
        </div>

        <div className="rounded-lg border bg-white p-4 shadow-soft">
          <div className="grid gap-3">
            {[
              {
                icon: BrainCircuit,
                title: "Simplify the material",
                copy: "Plain-English explanation, key concepts, common confusions."
              },
              {
                icon: ClipboardCheck,
                title: "Diagnose the gaps",
                copy: "Five conceptual questions, scored feedback, mistake types."
              },
              {
                icon: TimerReset,
                title: "Recover with urgency",
                copy: "Panic Mode plans for 24 hours, 3 days, or 7 days."
              }
            ].map((item) => (
              <div
                key={item.title}
                className="flex gap-4 rounded-md border bg-slate-50 p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white text-blue-600 shadow-sm">
                  <item.icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-semibold text-slate-950">{item.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {item.copy}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div
        id="report-flow-preview"
        className="grid gap-4 border-t py-6 lg:grid-cols-[0.8fr_1.2fr]"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
            Report flow
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-normal text-slate-950">
            From confusion to a screenshot-ready plan.
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: "Diagnose", value: "5 questions", icon: ClipboardCheck },
            { label: "Visualise", value: "Gap dashboard", icon: BarChart3 },
            { label: "Recover", value: "Timed plan", icon: TimerReset }
          ].map((item) => (
            <div key={item.label} className="rounded-lg border bg-white p-4 shadow-sm">
              <item.icon className="h-5 w-5 text-blue-700" />
              <p className="mt-3 text-sm font-semibold text-slate-950">{item.label}</p>
              <p className="mt-1 text-sm text-slate-600">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
