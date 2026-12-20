import { describe, expect, it } from 'vitest';
import { parseProgress } from './progress';

describe('parseProgress', () => {
  it('returns empty progress for missing or corrupt data', () => {
    expect(parseProgress(null)).toEqual({ concepts: {}, answers: {} });
    expect(parseProgress('{not json')).toEqual({ concepts: {}, answers: {} });
  });

  it('keeps valid entries and drops unknown ones', () => {
    const raw = JSON.stringify({
      concepts: { a: 'done', b: 'started', c: 'finished' },
      answers: {
        q1: { rating: 'solid', at: 1, keyPoints: [0, 2, 'x'] },
        q2: { rating: 'great', at: 1 },
        q3: { rating: 'missed', at: 'yesterday' },
      },
      last: 'a',
    });
    expect(parseProgress(raw)).toEqual({
      concepts: { a: 'done', b: 'started' },
      answers: { q1: { rating: 'solid', at: 1, keyPoints: [0, 2] } },
      last: 'a',
    });
  });
});
