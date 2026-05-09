"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { AlertTriangle, Gauge, Target, Timer } from "lucide-react";
import type { Evaluation, Urgency } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { dominantMistakeType } from "@/lib/scoring";

type DashboardProps = {
  evaluation: Evaluation;
  urgency: Urgency;
};

export function Dashboard({ evaluation, urgency }: DashboardProps) {
  const chartData = [
    { name: "Concept", value: evaluation.mistakeTypeCounts["concept gap"] },
    { name: "Detail", value: evaluation.mistakeTypeCounts["missing detail"] },
    { name: "Careless", value: evaluation.mistakeTypeCounts["careless mistake"] },
    { name: "Application", value: evaluation.mistakeTypeCounts["application gap"] },
    { name: "Vocabulary", value: evaluation.mistakeTypeCounts["vocabulary gap"] }
  ];
  const dominant = dominantMistakeType(evaluation.mistakeTypeCounts);

  return (
    <section className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
          Steps 6-7
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-normal text-slate-950">
          Learning gap dashboard
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Metric title="Overall score" value={`${evaluation.score}/100`} icon={Gauge} />
        <Metric
          title="Confidence"
          value={evaluation.confidenceLevel.split(" - ")[0]}
          icon={Target}
        />
        <Metric title="Urgency" value={urgency} icon={Timer} />
        <Metric title="Dominant mistake" value={dominant} icon={AlertTriangle} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>Weak concepts</CardTitle>
            <CardDescription>{evaluation.overallFeedback}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {evaluation.weakConcepts.length ? (
                evaluation.weakConcepts.map((concept) => (
                  <Badge key={concept} variant="amber">
                    {concept}
                  </Badge>
                ))
              ) : (
                <Badge variant="emerald">No major weak concept detected</Badge>
              )}
            </div>
            <div className="mt-5">
              <h3 className="text-sm font-semibold text-slate-950">
                Recommended focus
              </h3>
              <ul className="mt-2 space-y-2 text-sm leading-6 text-slate-600">
                {evaluation.recommendedFocusAreas.map((area) => (
                  <li key={area}>- {area}</li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mistake breakdown</CardTitle>
            <CardDescription>
              Errors are grouped by the type of intervention they need.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ left: 18, right: 18, top: 4, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={86}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip />
                  <Bar dataKey="value" fill="#2563eb" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Question-level feedback</CardTitle>
          <CardDescription>
            Each row links a quiz answer to a concept and next action.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3 pr-4">Question</th>
                  <th className="py-3 pr-4">Concept</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Mistake</th>
                  <th className="py-3 pr-4">Next action</th>
                </tr>
              </thead>
              <tbody>
                {evaluation.perQuestion.map((item) => (
                  <tr key={item.id} className="border-b last:border-0">
                    <td className="py-3 pr-4 font-medium">Q{item.id}</td>
                    <td className="py-3 pr-4">{item.targetConcept}</td>
                    <td className="py-3 pr-4">{item.status.replace("_", " ")}</td>
                    <td className="py-3 pr-4">{item.mistakeType}</td>
                    <td className="py-3 pr-4 text-slate-600">
                      {item.improvementTip}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function Metric({
  title,
  value,
  icon: Icon
}: {
  title: string;
  value: string;
  icon: React.ElementType;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-700">
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">{title}</p>
          <p className="truncate text-lg font-semibold text-slate-950">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
