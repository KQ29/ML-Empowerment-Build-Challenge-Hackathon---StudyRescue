import Link from "next/link";
import { RescueWorkflow } from "@/components/RescueWorkflow";

export const metadata = {
  title: "StudyRescue Workspace",
  description: "Run a guided StudyRescue AI session."
};

export default function WorkspacePage() {
  return (
    <main className="min-h-screen">
      <header className="border-b bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2 font-semibold text-slate-950">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-950 text-sm text-white">
              SR
            </span>
            StudyRescue AI
          </Link>
          <Link href="/" className="text-sm font-medium text-slate-600 hover:text-slate-950">
            Back to home
          </Link>
        </div>
      </header>
      <RescueWorkflow />
    </main>
  );
}

