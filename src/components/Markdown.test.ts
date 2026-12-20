import { describe, expect, it } from 'vitest';
import { parseBlocks } from './Markdown';
import { parseHash } from '../router';

describe('parseBlocks', () => {
  it('splits headings, lists, tables, fences and paragraphs', () => {
    const md = ['### Title', '', 'A line', 'continues.', '', '- one', '- two', '', '| a | b |', '|---|---|', '| 1 | 2 |', '', '```csharp', 'var x = 1;', '', '// kept', '```', '1. first'].join('\n');
    expect(parseBlocks(md)).toEqual([
      { kind: 'h', text: 'Title' },
      { kind: 'p', text: 'A line continues.' },
      { kind: 'ul', items: ['one', 'two'] },
      { kind: 'table', rows: [['a', 'b'], ['1', '2']] },
      { kind: 'code', lang: 'csharp', code: 'var x = 1;\n\n// kept' },
      { kind: 'ol', items: ['first'] },
    ]);
  });
});

describe('parseHash', () => {
  it('maps hashes to routes and falls back to home', () => {
    expect(parseHash('')).toEqual({ name: 'home' });
    expect(parseHash('#/nope')).toEqual({ name: 'home' });
    expect(parseHash('#/c/big-o')).toEqual({ name: 'concept', slug: 'big-o', tab: 'lesson' });
    expect(parseHash('#/c/big-o/practice/bo-analyze')).toEqual({ name: 'concept', slug: 'big-o', tab: 'practice', q: 'bo-analyze' });
    expect(parseHash('#/review/x')).toEqual({ name: 'review', q: 'x' });
  });
});
