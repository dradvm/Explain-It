import type { ReactNode } from 'react';

// Minimal highlighter: comments, strings, numbers, keywords. Enough to separate code structure from prose.
// shortcut: regex tokenizer, no real parsing; switch to a library (e.g. Shiki) if content needs more languages.

const KEYWORDS: Record<string, string[]> = {
  csharp: `abstract as async await base bool break case catch class const continue decimal default delegate do double else enum event false finally for foreach get if in init int interface internal is long namespace new null object out override params private protected public readonly record ref return sealed set static string struct switch this throw true try typeof using var virtual void when where while yield`.split(' '),
  tsx: `as async await break case catch class const continue default else export extends false finally for from function if import in interface let new null return switch this throw true try type typeof undefined var while`.split(' '),
  sql: `select from where join inner left right full outer on and or not null is as group by order having count sum insert into values update set delete create table index primary key foreign references distinct limit top`.split(' '),
};
KEYWORDS.ts = KEYWORDS.js = KEYWORDS.tsx;

const LINE_COMMENT: Record<string, string> = { csharp: '//', tsx: '//', ts: '//', js: '//', sql: '--' };

export function highlight(code: string, lang: string): ReactNode[] {
  const kw = KEYWORDS[lang];
  if (!kw) return [code];
  const comment = LINE_COMMENT[lang].replace(/\//g, '\\/');
  const re = new RegExp(
    `(${comment}[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)|(\\$?@?"(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*'|\`[^\`]*\`)|(\\b\\d[\\d_]*(?:\\.\\d+)?m?\\b)|(\\b[A-Za-z_]\\w*\\b)`,
    'g',
  );
  const words = new Set(kw);
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) {
    const [tok, cmt, str, num, word] = m;
    let cls: string | undefined;
    if (cmt) cls = 'tk-c';
    else if (str) cls = 'tk-s';
    else if (num) cls = 'tk-n';
    else if (word && words.has(lang === 'sql' ? word.toLowerCase() : word)) cls = 'tk-k';
    else if (word && /^[A-Z]/.test(word) && lang !== 'sql') cls = 'tk-t';
    if (!cls) continue;
    if (m.index > last) out.push(code.slice(last, m.index));
    out.push(<span key={m.index} className={cls}>{tok}</span>);
    last = m.index + tok.length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}
