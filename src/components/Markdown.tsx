import { Fragment, type ReactNode } from 'react';
import { highlight } from './highlight';

// Renders the small Markdown subset the content uses: ### headings, paragraphs, - and 1. lists,
// pipe tables, ``` fences, `code`, **bold** and *emphasis*. Builds React elements, so content can never inject HTML.

type Block =
  | { kind: 'h'; text: string }
  | { kind: 'p'; text: string }
  | { kind: 'ul' | 'ol'; items: string[] }
  | { kind: 'table'; rows: string[][] }
  | { kind: 'code'; lang: string; code: string };

export function parseBlocks(src: string): Block[] {
  const lines = src.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === '') {
      i++;
    } else if (line.trimStart().startsWith('```')) {
      const lang = line.trim().slice(3).trim();
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith('```')) code.push(lines[i++]);
      i++; // closing fence
      blocks.push({ kind: 'code', lang, code: code.join('\n') });
    } else if (line.startsWith('### ')) {
      blocks.push({ kind: 'h', text: line.slice(4) });
      i++;
    } else if (line.startsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        const cells = lines[i].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
        if (!cells.every((c) => /^:?-+:?$/.test(c))) rows.push(cells); // skip the --- separator row
        i++;
      }
      blocks.push({ kind: 'table', rows });
    } else if (/^(- |\d+\. )/.test(line)) {
      const ordered = !line.startsWith('- ');
      const items: string[] = [];
      while (i < lines.length && /^(- |\d+\. )/.test(lines[i])) items.push(lines[i++].replace(/^(- |\d+\. )/, ''));
      blocks.push({ kind: ordered ? 'ol' : 'ul', items });
    } else {
      const para: string[] = [];
      while (i < lines.length && lines[i].trim() !== '' && !/^(```|### |\||- |\d+\. )/.test(lines[i].trimStart())) {
        para.push(lines[i++]);
      }
      blocks.push({ kind: 'p', text: para.join(' ') });
    }
  }
  return blocks;
}

export function Inline({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(
      m[1] !== undefined ? <code key={m.index}>{m[1]}</code>
      : m[2] !== undefined ? <strong key={m.index}>{m[2]}</strong>
      : <em key={m.index}>{m[3]}</em>,
    );
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

const LANG_LABEL: Record<string, string> = { csharp: 'C#', tsx: 'TSX', ts: 'TypeScript', js: 'JavaScript', html: 'HTML', css: 'CSS', sql: 'SQL', text: '' };

export function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const label = LANG_LABEL[lang] ?? lang;
  return (
    <figure className="code">
      {label && <figcaption>{label}</figcaption>}
      <pre tabIndex={0}>
        <code>{highlight(code, lang)}</code>
      </pre>
    </figure>
  );
}

export function Markdown({ src, className }: { src: string; className?: string }) {
  return (
    <div className={className ? `md ${className}` : 'md'}>
      {parseBlocks(src).map((b, i) => {
        switch (b.kind) {
          case 'h':
            return <h3 key={i}><Inline text={b.text} /></h3>;
          case 'p':
            return <p key={i}><Inline text={b.text} /></p>;
          case 'ul':
          case 'ol': {
            const Tag = b.kind;
            return (
              <Tag key={i}>
                {b.items.map((it, j) => <li key={j}><Inline text={it} /></li>)}
              </Tag>
            );
          }
          case 'table':
            return (
              <div className="table-wrap" key={i} tabIndex={0}>
                <table>
                  <thead>
                    <tr>{b.rows[0].map((c, j) => <th key={j} scope="col"><Inline text={c} /></th>)}</tr>
                  </thead>
                  <tbody>
                    {b.rows.slice(1).map((r, j) => (
                      <tr key={j}>{r.map((c, k) => <td key={k}><Inline text={c} /></td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'code':
            return <CodeBlock key={i} code={b.code} lang={b.lang} />;
          default:
            return <Fragment key={i} />;
        }
      })}
    </div>
  );
}
