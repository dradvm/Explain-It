import { useSyncExternalStore } from 'react';

export type Rating = 'missed' | 'partial' | 'solid';
export type ConceptStatus = 'started' | 'done';

export interface Answer {
  rating: Rating;
  keyPoints: number[]; // indexes of key points the learner ticked
  at: number;
}

export interface Progress {
  concepts: Record<string, ConceptStatus>;
  answers: Record<string, Answer>; // keyed by question slug, which is stable
  last?: string; // last opened concept, for "continue"
}

const KEY = 'fresher-interview-map:v1';
const empty = (): Progress => ({ concepts: {}, answers: {} });
const RATINGS: Rating[] = ['missed', 'partial', 'solid'];

// localStorage is user-editable and may hold an older shape: keep only entries we recognise.
export function parseProgress(raw: string | null): Progress {
  if (!raw) return empty();
  try {
    const data = JSON.parse(raw);
    const p = empty();
    for (const [k, v] of Object.entries(data?.concepts ?? {})) {
      if (v === 'started' || v === 'done') p.concepts[k] = v;
    }
    for (const [k, v] of Object.entries(data?.answers ?? {}) as [string, Answer][]) {
      if (v && RATINGS.includes(v.rating) && typeof v.at === 'number') {
        p.answers[k] = { rating: v.rating, at: v.at, keyPoints: Array.isArray(v.keyPoints) ? v.keyPoints.filter(Number.isInteger) : [] };
      }
    }
    if (typeof data?.last === 'string') p.last = data.last;
    return p;
  } catch {
    return empty();
  }
}

function read(): Progress {
  try {
    return parseProgress(localStorage.getItem(KEY));
  } catch {
    return empty(); // storage blocked (private mode, disabled cookies)
  }
}

let state = read();
const listeners = new Set<() => void>();

function update(fn: (p: Progress) => Progress) {
  state = fn(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Progress still works for this visit; it just will not persist.
  }
  listeners.forEach((l) => l());
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      state = read();
      listeners.forEach((l) => l());
    }
  });
}

export function useProgress(): Progress {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
  );
}

export const progress = {
  open(slug: string) {
    if (state.last === slug && state.concepts[slug]) return;
    update((p) => ({ ...p, last: slug, concepts: { ...p.concepts, [slug]: p.concepts[slug] ?? 'started' } }));
  },
  setDone(slug: string, done: boolean) {
    update((p) => ({ ...p, concepts: { ...p.concepts, [slug]: done ? 'done' : 'started' } }));
  },
  answer(question: string, rating: Rating, keyPoints: number[]) {
    update((p) => ({ ...p, answers: { ...p.answers, [question]: { rating, keyPoints, at: Date.now() } } }));
  },
  reset() {
    update(() => empty());
  },
};
