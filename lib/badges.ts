import type { Difficulty } from "@/lib/types";

export function difficultyBadgeVariant(difficulty: Difficulty) {
  if (difficulty === "easy") return "emerald";
  if (difficulty === "medium") return "amber";
  return "red";
}

