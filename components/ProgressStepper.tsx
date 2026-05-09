import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type Step = {
  label: string;
  complete: boolean;
  active?: boolean;
  locked?: boolean;
};

export function ProgressStepper({ steps }: { steps: Step[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border bg-white p-3 shadow-sm">
      <div className="grid min-w-[720px] grid-cols-9 gap-2">
        {steps.map((step, index) => (
          <div key={step.label} className="flex items-center gap-2">
            <div
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                step.complete
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : step.active
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : step.locked
                      ? "border-slate-200 bg-slate-100 text-slate-400"
                    : "border-slate-200 bg-slate-50 text-slate-500"
              )}
            >
              {step.complete ? <Check className="h-4 w-4" /> : index + 1}
            </div>
            <span
              className={cn(
                "text-xs font-medium leading-4",
                step.active || step.complete ? "text-slate-950" : "text-slate-500"
              )}
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
