import { lang, t } from '../i18n';
import { parseConcept } from './parse';
import { domains as rawDomains, stages as rawStages, tierLabel as rawTierLabel } from './taxonomy';
import type { ConceptContent, Domain, Question, Stage, Tier, Topic } from './types';

const parseAll = (files: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(files).map(([path, raw]) => {
      const slug = path.slice(path.lastIndexOf('/') + 1, -'.md'.length);
      return [slug, parseConcept(slug, raw)];
    }),
  ) as Record<string, ConceptContent>;

export const enContentBySlug = parseAll(
  import.meta.glob('./concepts/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
);
export const viContentBySlug = parseAll(
  import.meta.glob('./concepts/vi/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
);

// Links are structure, not text: they always come from the English file.
export const contentBySlug: Record<string, ConceptContent> =
  lang === 'vi'
    ? Object.fromEntries(
        Object.entries(enContentBySlug).map(([slug, en]) => {
          const v = viContentBySlug[slug];
          return [slug, v ? { ...v, prerequisites: en.prerequisites, related: en.related } : en];
        }),
      )
    : enContentBySlug;

const title = (x: { title: string; vi?: string }) => (lang === 'vi' && x.vi ? x.vi : x.title);
export const domains: Domain[] = rawDomains.map((d) => ({
  ...d,
  title: title(d),
  short: lang === 'vi' && d.shortVi ? d.shortVi : d.short,
  topics: d.topics.map((tp) => ({ ...tp, title: title(tp), concepts: tp.concepts.map((c) => ({ ...c, title: title(c) })) })),
}));
export const stages: Stage[] = rawStages.map((s) => ({ ...s, title: t(s.title) }));
export const tierLabel = Object.fromEntries(Object.entries(rawTierLabel).map(([k, v]) => [k, t(v)])) as Record<Tier, string>;

export interface ConceptEntry {
  slug: string;
  title: string;
  domain: Domain;
  topic: Topic;
  content?: ConceptContent; // undefined = planned, not written yet
  fallback?: boolean; // Vietnamese chosen but this concept only exists in English
}

const domainBySlug = new Map(domains.map((d) => [d.slug, d]));

// Every concept, flattened in the recommended learning order.
export const concepts: ConceptEntry[] = stages.flatMap((stage) =>
  stage.domains.flatMap((ds) => {
    const domain = domainBySlug.get(ds)!;
    return domain.topics.flatMap((topic) =>
      topic.concepts.map((c) => ({
        ...c,
        domain,
        topic,
        content: contentBySlug[c.slug],
        fallback: lang === 'vi' && !!enContentBySlug[c.slug] && !viContentBySlug[c.slug],
      })),
    );
  }),
);

export const conceptBySlug = new Map(concepts.map((c) => [c.slug, c]));
export const writtenConcepts = concepts.filter((c) => c.content);

export const questionIndex = new Map<string, { question: Question; concept: ConceptEntry }>(
  writtenConcepts.flatMap((concept) =>
    concept.content!.questions.map((question) => [question.slug, { question, concept }] as const),
  ),
);

export function nextWritten(slug: string): ConceptEntry | undefined {
  const i = writtenConcepts.findIndex((c) => c.slug === slug);
  return i >= 0 ? writtenConcepts[i + 1] : undefined;
}

export function readingMinutes(content: ConceptContent): number {
  const words = (content.lesson + content.inPractice + content.mistakes.join(' ')).split(/\s+/).length;
  return Math.max(3, Math.round(words / 200 + content.questions.length * 2));
}

// Cross-file checks the PLAN.md importer was meant to enforce (§7.2). Run by the test suite.
export function validateContent(): string[] {
  const errors: string[] = [];
  const seen = new Map<string, string>();
  for (const c of concepts) {
    if (seen.has(c.slug)) errors.push(`duplicate concept slug "${c.slug}"`);
    seen.set(c.slug, c.slug);
  }
  for (const slug of Object.keys(enContentBySlug)) {
    if (!conceptBySlug.has(slug)) errors.push(`content/${slug}.md is not listed in taxonomy.ts`);
  }
  for (const d of rawDomains) {
    for (const x of [d, ...d.topics, ...d.topics.flatMap((tp) => tp.concepts)]) {
      if (!x.vi) errors.push(`taxonomy: ${x.slug} has no Vietnamese title`);
    }
    if (!d.shortVi) errors.push(`taxonomy: ${d.slug} has no Vietnamese short name`);
  }
  // A translation must line up with its English file: progress is keyed by question slug and key-point index.
  for (const [slug, v] of Object.entries(viContentBySlug)) {
    const en = enContentBySlug[slug];
    if (!en) {
      errors.push(`vi/${slug}.md has no English original`);
      continue;
    }
    if (v.questions.length !== en.questions.length) errors.push(`vi/${slug}: question count differs from English`);
    v.questions.forEach((q, i) => {
      const e = en.questions[i];
      const same =
        e && q.slug === e.slug && q.intent === e.intent && q.format === e.format && q.difficulty === e.difficulty && q.parent === e.parent;
      if (!same) errors.push(`vi/${slug}: question ${i + 1} (${q.slug}) does not match the English metadata`);
      else if (q.keyPoints.length !== e.keyPoints.length) errors.push(`vi/${slug}: ${q.slug} key point count differs`);
      else if (q.choices?.map((c) => !!c.correct).join() !== e.choices?.map((c) => !!c.correct).join())
        errors.push(`vi/${slug}: ${q.slug} choices differ`);
    });
  }
  const questionSlugs = new Set<string>();
  for (const c of writtenConcepts) {
    const content = c.content!;
    for (const link of [...(content.prerequisites ?? []), ...(content.related ?? [])]) {
      if (!conceptBySlug.has(link)) errors.push(`${c.slug}: links to unknown concept "${link}"`);
    }
    const local = new Set(content.questions.map((q) => q.slug));
    for (const q of content.questions) {
      if (questionSlugs.has(q.slug)) errors.push(`duplicate question slug "${q.slug}"`);
      questionSlugs.add(q.slug);
      if (q.parent && !local.has(q.parent)) errors.push(`${q.slug}: parent "${q.parent}" not in ${c.slug}`);
      if (q.parent === q.slug) errors.push(`${q.slug}: is its own parent`);
    }
  }
  // Prerequisites must never loop (PLAN.md §4.5).
  const state = new Map<string, 'visiting' | 'done'>();
  const visit = (slug: string, path: string[]) => {
    if (state.get(slug) === 'done') return;
    if (state.get(slug) === 'visiting') {
      errors.push(`prerequisite loop: ${[...path, slug].join(' → ')}`);
      return;
    }
    state.set(slug, 'visiting');
    for (const p of enContentBySlug[slug]?.prerequisites ?? []) visit(p, [...path, slug]);
    state.set(slug, 'done');
  };
  for (const slug of Object.keys(enContentBySlug)) visit(slug, []);
  return errors;
}
