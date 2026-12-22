import { useEffect } from 'react';
import { conceptBySlug, nextWritten, readingMinutes } from '../content';
import { t } from '../i18n';
import { progress, useProgress } from '../progress';
import { href } from '../router';
import { Icon } from './Icon';
import { Inline, Markdown } from './Markdown';
import { LEVEL_LABEL, Practice } from './Practice';

export function ConceptView({ slug, tab, q }: { slug: string; tab: 'lesson' | 'practice'; q?: string }) {
  const entry = conceptBySlug.get(slug);
  const p = useProgress();
  const content = entry?.content;

  useEffect(() => {
    if (content) progress.open(slug);
  }, [slug, content]);

  if (!entry || !content) {
    return (
      <div className="empty">
        <h1>{entry ? entry.title : t('Concept not found')}</h1>
        <p>{entry ? t('This concept is on the map but has not been written yet.') : t('This link does not match any concept.')}</p>
        <a className="btn primary" href={href.home()}>
          <Icon name="map" /> {t('Back to the roadmap')}
        </a>
      </div>
    );
  }

  const done = p.concepts[slug] === 'done';
  const next = nextWritten(slug);
  const sequence = content.questions.filter((x) => !x.parent).map((x) => x.slug);
  const levels = [...new Set(content.questions.map((x) => x.difficulty))].sort();
  const levelText = levels.length > 1 ? t('{a} to {b}', { a: LEVEL_LABEL[levels[0]], b: LEVEL_LABEL[levels[levels.length - 1]] }) : LEVEL_LABEL[levels[0]];
  const links = (slugs: string[] | undefined) =>
    (slugs ?? []).map((s) => conceptBySlug.get(s)).filter((c) => c !== undefined);

  const doneButton = (
    <button type="button" className={done ? 'btn done' : 'btn'} aria-pressed={done} onClick={() => progress.setDone(slug, !done)}>
      <Icon name="check" />
      {done ? t('Done') : t('Mark as done')}
    </button>
  );
  const nextLink = next && (
    <a className="btn ghost" href={href.concept(next.slug)}>
      {t('Next: {title}', { title: next.title })} <Icon name="arrow" />
    </a>
  );

  return (
    <article className="concept" data-tier={entry.domain.tier}>
      <header className="concept-head">
        <p className="crumbs">
          <a className="crumbs-map" href={href.home()}>
            <Icon name="map" size={16} /> {t('Map')}
          </a>
          <span>{entry.domain.title}</span>
          <Icon name="chevron" size={14} />
          <span>{entry.topic.title}</span>
        </p>
        <h1>{entry.title}</h1>
        {tab === 'lesson' && <p className="lead">{content.summary}</p>}
        {entry.fallback && <p className="fallback-note">{t('This lesson is not translated yet, so it is shown in English.')}</p>}
        <div className="concept-meta">
          <span><Icon name="clock" size={16} /> {t('~{n} min', { n: readingMinutes(content) })}</span>
          <span>
            <Icon name="target" size={16} />
            {t('{n} questions', { n: sequence.length })}
            {content.questions.length > sequence.length &&
              (content.questions.length - sequence.length > 1
                ? t(' + {n} follow-ups', { n: content.questions.length - sequence.length })
                : t(' + {n} follow-up', { n: 1 }))}
          </span>
          <span>{levelText}</span>
          {doneButton}
        </div>
        <nav className="tabs" aria-label={t('Concept sections')}>
          <a href={href.concept(slug)} aria-current={tab === 'lesson' ? 'page' : undefined}>
            <Icon name="book" size={16} /> {t('Lesson')}
          </a>
          <a href={href.practice(slug)} aria-current={tab === 'practice' ? 'page' : undefined}>
            <Icon name="target" size={16} /> {t('Practice')} <span className="tab-count">{sequence.length}</span>
          </a>
        </nav>
      </header>

      {tab === 'lesson' ? (
        <div className="lesson">
          <Markdown src={content.lesson} />

          <section className="lesson-mistakes">
            <h2>
              <Icon name="alert" /> {t('Common mistakes')}
            </h2>
            <ul>{content.mistakes.map((m, i) => <li key={i}><Inline text={m} /></li>)}</ul>
          </section>

          <section>
            <h2>{t('In practice')}</h2>
            <Markdown src={content.inPractice} />
          </section>

          {(links(content.prerequisites).length > 0 || links(content.related).length > 0) && (
            <section className="links">
              {[
                [t('Builds on'), links(content.prerequisites)] as const,
                [t('Related'), links(content.related)] as const,
              ].map(([label, list]) =>
                list.length ? (
                  <div key={label}>
                    <h2>{label}</h2>
                    <ul>
                      {list.map((c) => (
                        <li key={c.slug} data-tier={c.domain.tier}>
                          {c.content ? (
                            <a href={href.concept(c.slug)}>{c.title}</a>
                          ) : (
                            <span className="soon">
                              {c.title} <em>{t('soon')}</em>
                            </span>
                          )}
                          <span className="link-domain">{c.domain.short}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null,
              )}
            </section>
          )}

          <footer className="lesson-foot">
            <a className="btn primary" href={href.practice(slug)}>
              <Icon name="target" /> {t('Practise {n} questions', { n: sequence.length })}
            </a>
            {nextLink}
          </footer>
        </div>
      ) : (
        <Practice
          sequence={sequence}
          current={q}
          hrefFor={(qs) => href.practice(slug, qs)}
          finish={
            <>
              {doneButton}
              {nextLink}
              <a className="btn ghost" href={href.concept(slug)}>
                <Icon name="book" /> {t('Back to the lesson')}
              </a>
            </>
          }
        />
      )}
    </article>
  );
}
