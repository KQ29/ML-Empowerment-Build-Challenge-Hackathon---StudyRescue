import type { FinalReport as FinalReportType } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function FinalReport({ report }: { report: FinalReportType }) {
  const chartRows = Object.entries(report.mistakeTypeCounts);

  return (
    <section id="final-report-preview" className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
          Step 9
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-normal text-slate-950">
          Final Study Rescue Report
        </h2>
      </div>

      <Card className="border-slate-300 shadow-soft">
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle className="text-2xl">{report.title}</CardTitle>
              <CardDescription>{report.executiveSummary}</CardDescription>
            </div>
            <Badge variant="emerald">Screenshot-ready</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <ReportMetric title="Quiz score" value={`${report.score}/100`} />
            <ReportMetric title="Confidence" value={report.confidenceLevel} />
            <ReportMetric title="Next action" value={report.recommendedNextAction} />
          </div>

          <ReportSection title="Simplified summary">
            <p>{report.simplifiedSummary}</p>
          </ReportSection>

          <div className="grid gap-4 lg:grid-cols-2">
            <ReportSection title="AI explanation">
              <p>{report.aiExplanation}</p>
            </ReportSection>
            <ReportSection title="Why this matters">
              <p>{report.whyThisMatters}</p>
            </ReportSection>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <ReportSection title="Key concepts">
              <div className="flex flex-wrap gap-2">
                {report.keyConcepts.map((concept) => (
                  <Badge key={concept} variant="blue">
                    {concept}
                  </Badge>
                ))}
              </div>
            </ReportSection>
            <ReportSection title="Weak areas">
              <div className="flex flex-wrap gap-2">
                {report.weakAreas.map((area) => (
                  <Badge key={area} variant="amber">
                    {area}
                  </Badge>
                ))}
              </div>
            </ReportSection>
          </div>

          <ReportSection title="Mistake breakdown">
            <div className="grid gap-2 sm:grid-cols-5">
              {chartRows.map(([label, count]) => (
                <div key={label} className="rounded-md border bg-slate-50 p-3">
                  <p className="text-xs leading-4 text-slate-500">{label}</p>
                  <p className="mt-1 text-2xl font-semibold text-slate-950">
                    {count}
                  </p>
                </div>
              ))}
            </div>
          </ReportSection>

          <ReportSection title="Personalised rescue plan">
            <p className="mb-3">{report.rescuePlan.strategySummary}</p>
            <div className="space-y-2">
              {report.rescuePlan.timeBlocks.map((block) => (
                <div key={block.label} className="rounded-md border bg-white p-3">
                  <p className="font-semibold text-slate-950">
                    {block.label} · {block.duration}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {block.focus}: {block.activity}
                  </p>
                </div>
              ))}
            </div>
          </ReportSection>
        </CardContent>
      </Card>
    </section>
  );
}

function ReportMetric({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-md border bg-slate-50 p-4">
      <p className="text-xs font-medium text-slate-500">{title}</p>
      <p className="mt-1 text-lg font-semibold leading-6 text-slate-950">
        {value}
      </p>
    </div>
  );
}

function ReportSection({
  title,
  children
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-md border bg-slate-50 p-4 text-sm leading-6 text-slate-700">
      <h3 className="mb-3 text-sm font-semibold text-slate-950">{title}</h3>
      {children}
    </div>
  );
}
