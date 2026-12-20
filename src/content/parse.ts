import type { Choice, ConceptContent, Difficulty, Format, Intent, Question } from './types';

const INTENTS: Intent[] = ['Conceptual', 'Application', 'CodeAnalysis', 'Debugging', 'Design', 'Comparison', 'Scenario'];
const FORMATS: Format[] = ['OpenEnded', 'SingleChoice', 'PredictOutput'];

// Splits on lines starting with `marker` ("# " or "## "), ignoring lines inside ``` fences.
function splitSections(lines: string[], marker: string): { title: string; body: string[] }[] {
  const out: { title: string; body: string[] }[] = [];
  let inFence = false;
  let current: { title: string; body: string[] } | null = null;
  for (const line of lines) {
    if (line.trimStart().startsWith('```')) inFence = !inFence;
    if (!inFence && line.startsWith(marker)) {
      current = { title: line.slice(marker.length).trim(), body: [] };
      out.push(current);
    } else if (current) {
      current.body.push(line);
    }
  }
  return out;
}

const text = (body: string[]) => body.join('\n').trim();
const list = (body: string[]) =>
  body.filter((l) => l.startsWith('- ')).map((l) => l.slice(2).trim());
const csv = (v: string | undefined) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : []);

export function parseConcept(slug: string, raw: string): ConceptContent {
  const fail = (msg: string): never => {
    throw new Error(`content/${slug}.md: ${msg}`);
  };
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  if (lines[0] !== '---') fail('missing front matter');
  const end = lines.indexOf('---', 1);
  if (end < 0) fail('unterminated front matter');

  const meta: Record<string, string> = {};
  for (const l of lines.slice(1, end)) {
    const i = l.indexOf(':');
    if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim();
  }
  if (!meta.summary) fail('front matter needs a summary');

  const sections = splitSections(lines.slice(end + 1), '# ');
  const section = (title: string) => {
    const s = sections.find((x) => x.title === title);
    if (!s) fail(`missing "# ${title}" section`);
    return s!.body;
  };

  const questions = sections
    .filter((s) => s.title.startsWith('Question:'))
    .map((s) => parseQuestion(s.title.slice('Question:'.length).trim(), s.body, fail));
  if (questions.length === 0) fail('needs at least one question');

  return {
    summary: meta.summary,
    prerequisites: csv(meta.prerequisites),
    related: csv(meta.related),
    lesson: text(section('Lesson')),
    mistakes: list(section('Common mistakes')),
    inPractice: text(section('In practice')),
    questions,
  };
}

function parseQuestion(slug: string, body: string[], fail: (m: string) => never): Question {
  const at = (m: string) => fail(`question "${slug}": ${m}`);
  if (!/^[a-z0-9-]+$/.test(slug)) at('slug must be lowercase letters, digits and dashes');

  const firstSub = body.findIndex((l) => l.startsWith('## '));
  const meta: Record<string, string> = {};
  for (const l of body.slice(0, firstSub < 0 ? body.length : firstSub)) {
    const i = l.indexOf(':');
    if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim();
  }
  const subs = splitSections(body, '## ');
  const sub = (title: string, required = true) => {
    const s = subs.find((x) => x.title === title);
    if (!s && required) at(`missing "## ${title}"`);
    return s?.body;
  };

  const intent = meta.intent as Intent;
  const format = meta.format as Format;
  const difficulty = Number(meta.difficulty) as Difficulty;
  if (!INTENTS.includes(intent)) at(`unknown intent "${meta.intent}"`);
  if (!FORMATS.includes(format)) at(`unknown format "${meta.format}"`);
  if (![1, 2, 3].includes(difficulty)) at(`difficulty must be 1, 2 or 3`);

  const keyPoints = list(sub('Key points')!);
  if (keyPoints.length === 0) at('needs key points');

  let choices: Choice[] | undefined;
  const choiceBody = sub('Choices', false);
  if (format === 'OpenEnded') {
    if (choiceBody) at('open-ended questions cannot have choices');
  } else {
    if (!choiceBody) at(`${format} needs a "## Choices" section`);
    choices = list(choiceBody!).map((l) => {
      const m = /^\[( |x)\]\s+(.*)$/.exec(l);
      if (!m) at(`choice must start with [ ] or [x]: "${l}"`);
      const [choiceText, explanation] = m![2].split(' :: ');
      return { text: choiceText.trim(), correct: m![1] === 'x', explanation: explanation?.trim() };
    });
    if (choices.filter((c) => c.correct).length !== 1) at('needs exactly one correct choice');
  }

  const mistakes = sub('Mistakes', false);
  return {
    slug,
    intent,
    format,
    difficulty,
    prompt: text(sub('Prompt')!),
    answer: text(sub('Answer')!),
    keyPoints,
    mistakes: mistakes ? list(mistakes) : undefined,
    why: text(sub('Why it matters')!),
    choices,
    parent: meta.parent || undefined,
  };
}
