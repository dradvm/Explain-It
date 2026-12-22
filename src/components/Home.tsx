import { conceptBySlug, concepts, domains, questionIndex, readingMinutes, writtenConcepts } from '../content';
import { t } from '../i18n';
import { progress, useProgress, type Progress } from '../progress';
import { href } from '../router';
import { Icon } from './Icon';
import { Inline } from './Markdown';
import { RATING_LABEL } from './Practice';

export function reviewQueue(p: Progress): string[] {
  return Object.entries(p.answers)
    .filter(([slug, a]) => a.rating !== 'solid' && questionIndex.has(slug))
    .sort((a, b) => a[1].at - b[1].at)
    .map(([slug]) => slug);
}

export function Home() {
  const p = useProgress();
  const last = p.last ? conceptBySlug.get(p.last) : undefined;
  const firstUndone = writtenConcepts.find((c) => p.concepts[c.slug] !== 'done');
  const resume = last && p.concepts[last.slug] !== 'done' ? last : firstUndone;
  const queue = reviewQueue(p);
  const fresh = Object.keys(p.concepts).length === 0;
  const answered = Object.keys(p.answers).length;

  return (
    <div className="home">
      <h1>{t('Learn it well enough to explain it.')}</h1>
      <p className="lead">
        {t('A roadmap of what fresher software engineering interviews actually test: fundamentals and design first, with C#, ASP.NET Core and React as the setting. Read a short lesson, answer in your own words, then compare with a model answer. No account needed; your progress stays in this browser.')}
      </p>

      <section className="resume" data-tier={resume?.domain.tier}>
        {resume ? (
          <>
            <h2>{fresh ? t('Start with {title}', { title: resume.title }) : t('Continue with {title}', { title: resume.title })}</h2>
            <p className="resume-summary">{resume.content?.summary}</p>
            <ol className="line" aria-hidden>
              {concepts.filter((c) => c.domain.slug === resume.domain.slug).map((c) => (
                <li key={c.slug} data-status={p.concepts[c.slug]} data-here={c === resume || undefined}>
                  {p.concepts[c.slug] === 'done' && <Icon name="check" size={10} />}
                </li>
              ))}
            </ol>
            <p className="resume-meta">
              <span>{resume.domain.title}</span>
              {resume.content && <span><Icon name="clock" size={16} /> {t('~{n} min', { n: readingMinutes(resume.content) })}</span>}
            </p>
          </>
        ) : (
          <p className="all-done">
            <Icon name="check" /> {t('Every written concept is done. Keep reviewing.')}
          </p>
        )}
        <div className="home-cta">
          {resume && (
            <a className="btn primary big" href={href.concept(resume.slug)}>
              {t('Open the lesson')} <Icon name="arrow" />
            </a>
          )}
          {queue.length > 0 && (
            <a className="btn big" href={href.review()}>
              <Icon name="repeat" /> {queue.length === 1 ? t('Review {n} question', { n: 1 }) : t('Review {n} questions', { n: queue.length })}
            </a>
          )}
        </div>
      </section>

      {queue.length > 0 && (
        <section className="home-section">
          <h2>{t('Waiting for review')}</h2>
          <ul className="review-preview">
            {queue.slice(0, 4).map((slug) => {
              const { question, concept } = questionIndex.get(slug)!;
              const r = p.answers[slug].rating;
              return (
                <li key={slug}>
                  <a href={href.review(slug)}>
                    <span className="rating-tag" data-rating={r}>{RATING_LABEL[r]}</span>
                    <span className="rp-text">
                      <span className="rp-q"><Inline text={question.prompt.split('\n')[0]} /></span>
                      <span className="rp-c">{concept.title}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="home-section">
        <h2>{t('How each concept works')}</h2>
        <ol className="steps">
          <li><span>
            <strong>{t('Read the lesson.')}</strong> {t('The idea, a code example, the mistakes people make and where it shows up in real work.')}
          </span></li>
          <li><span>
            <strong>{t('Answer before you look.')}</strong> {t('Write your explanation or pick an answer, as if the interviewer were waiting.')}
          </span></li>
          <li><span>
            <strong>{t('Check yourself honestly.')}</strong> {t('Tick the key points you covered and rate it Missed, Partial or Solid. Anything short of Solid comes back in Review.')}
          </span></li>
        </ol>
      </section>

      <section className="home-section">
        <h2 className="standing-title">{t('Where you stand')}</h2>
        <ul className="standing">
          {domains.map((d) => {
            const cs = concepts.filter((c) => c.domain.slug === d.slug && c.content);
            const qs = cs.flatMap((c) => c.content!.questions.map((q) => q.slug));
            const ans = qs.filter((q) => p.answers[q]);
            const solid = ans.filter((q) => p.answers[q].rating === 'solid');
            const done = cs.filter((c) => p.concepts[c.slug] === 'done').length;
            return (
              <li key={d.slug} data-tier={d.tier}>
                <h3>{d.title}</h3>
                <span className="bar" aria-hidden>
                  <span style={{ width: `${cs.length ? (done / cs.length) * 100 : 0}%` }} />
                </span>
                <dl>
                  <div><dt>{t('Concepts done')}</dt><dd>{done} / {cs.length}</dd></div>
                  <div><dt>{t('Questions answered')}</dt><dd>{ans.length} / {qs.length}</dd></div>
                  <div><dt>{t('Rated solid')}</dt><dd>{solid.length}</dd></div>
                </dl>
              </li>
            );
          })}
        </ul>
        <p className="fine">
          {t('{w} of {n} concepts on the map are written.', { w: writtenConcepts.length, n: concepts.length })}{' '}
          {answered > 0 && (
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                if (window.confirm(t('Clear all progress saved in this browser? This cannot be undone.'))) progress.reset();
              }}
            >
              {t('Reset my progress')}
            </button>
          )}
        </p>
      </section>
    </div>
  );
}
