# StudyRescue AI

**Turn exam panic into a personalised recovery plan.**

StudyRescue AI is a polished Next.js MVP for students who feel confused before an exam. It is not a generic chatbot or a simple quiz generator. It diagnoses learning gaps, classifies mistake patterns, and converts confusion into a time-aware recovery plan.

## Problem Statement

Students under exam pressure often reread everything because they do not know what they actually misunderstand. That wastes time and increases panic. They need a structured way to identify weak concepts, practise the right questions, and recover high-impact marks quickly.

## Solution Overview

StudyRescue AI turns pasted study material into a guided recovery workflow:

The homepage at `/` sells the product. The workspace at `/app` runs the product:

1. Paste confusing lecture notes.
2. Choose exam urgency: 24 hours, 3 days, or 7 days.
3. Generate a simplified explanation and key concepts.
4. Generate a five-question diagnostic quiz.
5. Answer in your own words.
6. Analyse answers, weak concepts, and mistake types.
7. View a dashboard.
8. Generate a personalised rescue plan.
9. Produce a Study Rescue Report for screenshots and Devpost.

## Key Features

- Modern AI SaaS-style interface built with Next.js and Tailwind CSS.
- Step-by-step recovery workflow instead of a chatbot-only interface.
- Demo mode fallback when `OPENAI_API_KEY` is missing.
- OpenAI API integration through a Next.js API route.
- Five-question diagnostic quiz focused on understanding.
- Answer evaluation with score, feedback, weak concepts, and mistake types.
- Recharts dashboard for score, confidence, weak areas, and mistake breakdown.
- Exam Panic Mode:
  - **24 hours:** high-impact concepts, core misunderstandings, fast retest.
  - **3 days:** weak-area blocks, practice questions, revision cycles.
  - **7 days:** learning, practice, retest, consolidation.
- Screenshot-ready final Study Rescue Report.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-style local components
- Recharts
- OpenAI API via `app/api/rescue/route.ts`
- Deterministic demo fallback data

## Architecture

```text
Browser UI
  |
  v
Next.js App Router
  |
  +-- app/page.tsx
  |     - short landing page
  |     - product positioning
  |     - CTA to /app
  |
  +-- app/app/page.tsx
  |     - StudyRescue workspace route
  |
  +-- components/RescueWorkflow.tsx
  |     - guided wizard
  |     - compact completed-step summaries
  |     - locked future steps
  |     - dashboard and final report
  |
  +-- app/api/rescue/route.ts
        |
        +-- lib/ai.ts
        |     - OpenAI Responses API structured JSON
        |     - model defaults to gpt-4o-mini
        |
        +-- lib/demo-data.ts
        |     - deterministic no-key fallback
        |
        +-- lib/scoring.ts
              - local scoring normalization
              - mistake type counts
```

## Run Locally

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env.local
```

Optional OpenAI configuration:

```bash
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-4o-mini
```

Start the app:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Demo Mode

If `OPENAI_API_KEY` is not set, StudyRescue AI runs in deterministic demo mode. The full workflow still works: sample notes, simplification, quiz generation, answer evaluation, dashboard, rescue plan, and final report.

If an OpenAI request fails, the API route falls back to demo mode instead of crashing.

## Target Prize Categories

- AI for Education
- Data-Driven Insights
- Productivity Booster
- Best Web AI App
- Most Impactful Project

## Future Improvements

- PDF and slide upload.
- Subject-specific marking rubrics.
- Spaced repetition calendar export.
- Teacher dashboard for class-level weak concepts.
- Attempt history and progress tracking.
- Voice-based self-explanation checks.
