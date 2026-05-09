import { CheckCircle2, Clock3 } from "lucide-react";
import type { RescuePlan as RescuePlanType } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function RescuePlan({ plan }: { plan: RescuePlanType }) {
  return (
    <section className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
          Step 8
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-normal text-slate-950">
          Personalised rescue plan
        </h2>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle>{plan.urgency} Exam Panic Mode</CardTitle>
              <CardDescription>{plan.strategySummary}</CardDescription>
            </div>
            <Badge variant="blue">{plan.recommendedNextAction}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-3">
            {plan.timeBlocks.map((block) => (
              <div key={block.label} className="rounded-md border bg-slate-50 p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-950">
                  <Clock3 className="h-4 w-4 text-blue-700" />
                  {block.label} · {block.duration}
                </div>
                <p className="text-sm font-medium text-slate-900">{block.focus}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {block.activity}
                </p>
                <p className="mt-3 text-xs leading-5 text-slate-500">
                  Success check: {block.successCheck}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <List title="High-impact concepts" items={plan.highImpactConcepts} />
            <List title="Practice tasks" items={plan.practiceTasks} />
            <List title="Panic rules" items={plan.panicRules} />
          </div>
          <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900">
            <strong>Retest plan:</strong> {plan.retestPlan}
          </div>
          <p className="text-sm leading-6 text-slate-600">
            {plan.personalisationNote}
          </p>
        </CardContent>
      </Card>
    </section>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-md border bg-white p-4">
      <h3 className="text-sm font-semibold text-slate-950">{title}</h3>
      <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

