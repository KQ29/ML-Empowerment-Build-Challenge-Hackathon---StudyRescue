"use client";

import type { QuizQuestion, UserAnswers } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { difficultyBadgeVariant } from "@/lib/badges";

type QuizCardProps = {
  quiz: QuizQuestion[];
  answers: UserAnswers;
  onAnswerChange: (id: number, value: string) => void;
};

export function QuizCard({ quiz, answers, onAnswerChange }: QuizCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Step 5: Answer the diagnostic quiz</CardTitle>
        <CardDescription>
          Use your own words. The goal is to expose learning gaps, not to look
          polished.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {quiz.map((question) => (
          <div key={question.id} className="rounded-md border bg-slate-50 p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge variant="blue">Q{question.id}</Badge>
              <Badge variant="outline">{question.targetConcept}</Badge>
              <Badge variant={difficultyBadgeVariant(question.difficulty)}>
                {question.difficulty}
              </Badge>
            </div>
            <p className="font-medium leading-7 text-slate-950">
              {question.question}
            </p>
            <Textarea
              value={answers[question.id] ?? ""}
              onChange={(event) => onAnswerChange(question.id, event.target.value)}
              className="mt-3 min-h-[100px] bg-white"
              placeholder="Write your answer here..."
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
