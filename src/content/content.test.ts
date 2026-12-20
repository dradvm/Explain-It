import { describe, expect, it } from 'vitest';
import { contentBySlug, enContentBySlug, questionIndex, validateContent, viContentBySlug, writtenConcepts } from '.';
import { parseConcept } from './parse';

describe('content', () => {
  it('passes cross-file validation', () => {
    expect(validateContent()).toEqual([]);
  });

  it('covers every intent, format and difficulty (PLAN.md §9)', () => {
    const qs = [...questionIndex.values()].map((x) => x.question);
    expect(new Set(qs.map((q) => q.intent)).size).toBe(7);
    expect(new Set(qs.map((q) => q.format)).size).toBe(3);
    expect(new Set(qs.map((q) => q.difficulty)).size).toBe(3);
    expect(qs.some((q) => q.parent)).toBe(true);
  });

  it('loaded every concept file', () => {
    expect(writtenConcepts.length).toBe(Object.keys(contentBySlug).length);
  });

  it('has a Vietnamese translation for every concept', () => {
    expect(Object.keys(enContentBySlug).filter((s) => !viContentBySlug[s])).toEqual([]);
  });
});

describe('parseConcept', () => {
  const base = `---\nsummary: s\n---\n# Lesson\nx\n# Common mistakes\n- m\n# In practice\np\n`;
  const q = (extra: string) =>
    `${base}# Question: q1\nintent: Conceptual\nformat: SingleChoice\ndifficulty: 1\n## Prompt\np\n${extra}## Answer\na\n## Key points\n- k\n## Why it matters\nw\n`;

  it('rejects choice questions without exactly one correct choice', () => {
    expect(() => parseConcept('t', q('## Choices\n- [ ] a\n- [ ] b\n'))).toThrow(/exactly one correct/);
    expect(() => parseConcept('t', q('## Choices\n- [x] a\n- [x] b\n'))).toThrow(/exactly one correct/);
  });

  it('parses choices and explanations', () => {
    const c = parseConcept('t', q('## Choices\n- [x] `a` :: because\n- [ ] b\n'));
    expect(c.questions[0].choices).toEqual([
      { text: '`a`', correct: true, explanation: 'because' },
      { text: 'b', correct: false, explanation: undefined },
    ]);
  });

  it('ignores headings inside code fences', () => {
    const c = parseConcept('t', base.replace('# Lesson\nx', '# Lesson\n```bash\n# not a heading\n```') + q('').slice(base.length).replace('SingleChoice', 'OpenEnded'));
    expect(c.lesson).toContain('# not a heading');
  });

  it('rejects unknown intents', () => {
    expect(() => parseConcept('t', q('## Choices\n- [x] a\n').replace('Conceptual', 'Trivia'))).toThrow(/unknown intent/);
  });
});
