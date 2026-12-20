// Content model from PLAN.md §4 and §7. Markdown fields use the small subset rendered by components/Markdown.tsx.

export type Tier = 'A' | 'B' | 'C' | 'D';
export type Difficulty = 1 | 2 | 3;
export type Intent =
  | 'Conceptual'
  | 'Application'
  | 'CodeAnalysis'
  | 'Debugging'
  | 'Design'
  | 'Comparison'
  | 'Scenario';
export type Format = 'OpenEnded' | 'SingleChoice' | 'PredictOutput';

export interface Choice {
  text: string; // markdown
  correct?: boolean;
  explanation?: string;
}

export interface Question {
  slug: string; // stable, never reused: progress is keyed by it
  intent: Intent;
  format: Format;
  difficulty: Difficulty;
  prompt: string; // markdown
  answer: string; // markdown, written as an interviewer wants to hear it
  keyPoints: string[]; // 3–5
  mistakes?: string[];
  why: string;
  choices?: Choice[]; // SingleChoice / PredictOutput only, exactly one correct
  parent?: string; // makes this a follow-up of another question in the same concept
}

export interface ConceptContent {
  summary: string;
  lesson: string; // markdown
  mistakes: string[];
  inPractice: string; // markdown
  prerequisites?: string[]; // concept slugs
  related?: string[]; // concept slugs
  questions: Question[];
}

export interface ConceptRef {
  slug: string;
  title: string;
  vi?: string; // Vietnamese title
}

export interface Topic {
  slug: string;
  title: string;
  vi?: string;
  concepts: ConceptRef[];
}

export interface Domain {
  slug: string;
  title: string;
  short: string;
  vi?: string;
  shortVi?: string;
  tier: Tier;
  topics: Topic[];
}

export interface Stage {
  title: string;
  domains: string[];
  parallel?: boolean;
}
