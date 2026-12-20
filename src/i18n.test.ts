import { describe, expect, it } from 'vitest';
import { vi } from './i18n';
import { stages, tierLabel } from './content/taxonomy';

const sources = import.meta.glob(['./**/*.{ts,tsx}', '!./**/*.test.ts', '!./i18n.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

describe('i18n', () => {
  it('has a Vietnamese string for every t() call and taxonomy label', () => {
    const keys = Object.values(sources).flatMap((src) =>
      [...src.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]),
    );
    keys.push(...stages.map((s) => s.title), ...Object.values(tierLabel));
    expect(keys.length).toBeGreaterThan(80);
    expect([...new Set(keys)].filter((k) => !(k in vi))).toEqual([]);
  });
});
