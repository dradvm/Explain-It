import { conceptBySlug, concepts, domains, questionIndex, writtenConcepts } from '../content';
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

      <div className="home-cta">
        {resume ? (
          <a className="btn primary big" href={href.concept(resume.slug)}>
            {fresh ? t('Start with {title}', { title: resume.title }) : t('Continue with {title}', { title: resume.title })} <Icon name="arrow" />
          </a>
        ) : (
          <p className="all-done">
            <Icon name="check" /> {t('Every written concept is done. Keep reviewing.')}
          </p>
        )}
        {queue.length > 0 && (
          <a className="btn" href={href.review()}>
            <Icon name="repeat" /> {queue.length === 1 ? t('Review {n} question', { n: 1 }) : t('Review {n} questions', { n: queue.length })}
          </a>
        )}
      </div>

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

      <section className="home-section standing-section">
        <h2>{t('Where you stand')}</h2>
        <div className="table-wrap" tabIndex={0}>
          <table className="standing">
            <thead>
              <tr>
                <th scope="col">{t('Domain')}</th>
                <th scope="col">{t('Concepts done')}</th>
                <th scope="col">{t('Questions answered')}</th>
                <th scope="col">{t('Rated solid')}</th>
              </tr>
            </thead>
            <tbody>
              {domains.map((d) => {
                const cs = concepts.filter((c) => c.domain.slug === d.slug && c.content);
                const qs = cs.flatMap((c) => c.content!.questions.map((q) => q.slug));
                const ans = qs.filter((q) => p.answers[q]);
                const solid = ans.filter((q) => p.answers[q].rating === 'solid');
                return (
                  <tr key={d.slug} data-tier={d.tier}>
                    <th scope="row">
                      <span className="tier-dot" aria-hidden />
                      {d.title}
                    </th>
                    <td>{cs.filter((c) => p.concepts[c.slug] === 'done').length} / {cs.length}</td>
                    <td>{ans.length} / {qs.length}</td>
                    <td>{solid.length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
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
