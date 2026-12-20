import { useEffect, useState } from 'react';
import { conceptBySlug, domains, stages, tierLabel, writtenConcepts } from '../content';
import type { Domain, Tier } from '../content/types';
import { t } from '../i18n';
import { useProgress, type Progress } from '../progress';
import { href } from '../router';
import { Icon } from './Icon';

const domainBySlug = new Map(domains.map((d) => [d.slug, d]));

function domainStats(d: Domain, p: Progress) {
  const all = d.topics.flatMap((t) => t.concepts);
  const written = all.filter((c) => conceptBySlug.get(c.slug)?.content);
  const done = written.filter((c) => p.concepts[c.slug] === 'done').length;
  const started = written.some((c) => p.concepts[c.slug]);
  const status = written.length > 0 && done === written.length ? 'done' : started ? 'started' : 'none';
  return { total: all.length, written: written.length, done, status };
}

export function RoadMap({ current }: { current?: string }) {
  const p = useProgress();
  const focus = current ?? p.last ?? writtenConcepts[0]?.slug;
  const focusDomain = focus ? conceptBySlug.get(focus)?.domain.slug : undefined;
  const [open, setOpen] = useState<Set<string>>(() => new Set(focusDomain ? [focusDomain] : []));

  // Opening a concept from elsewhere (home, next links) reveals it on the map.
  useEffect(() => {
    if (focusDomain) setOpen((s) => (s.has(focusDomain) ? s : new Set(s).add(focusDomain)));
  }, [focusDomain]);

  const toggle = (slug: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(slug)) n.delete(slug);
      else n.add(slug);
      return n;
    });

  const noProgress = Object.keys(p.concepts).length === 0;
  const doneCount = writtenConcepts.filter((c) => p.concepts[c.slug] === 'done').length;

  return (
    <nav className="map" aria-label={t('Learning roadmap')}>
      <div className="map-head">
        <h2>{t('Roadmap')}</h2>
        <p className="map-count">
          <strong>{doneCount}</strong> {t('of {n} concepts done', { n: writtenConcepts.length })}
        </p>
        <ul className="legend" aria-label={t('Line colours')}>
          {(Object.keys(tierLabel) as Tier[]).map((t) => (
            <li key={t} data-tier={t}>
              <span className="legend-swatch" aria-hidden />
              {tierLabel[t]}
            </li>
          ))}
        </ul>
      </div>

      <ol className="stages">
        {stages.map((stage, i) => (
          <li className="stage" key={stage.title}>
            <h3 className="stage-title">
              <span className="stage-n" aria-hidden>{i + 1}</span>
              <span>
                <span className="visually-hidden">{t('Stage {n}: ', { n: i + 1 })}</span>
                {stage.title}
                {stage.parallel && <span className="stage-note">{t('side by side')}</span>}
              </span>
            </h3>
            <ul className="stations">
              {stage.domains.map((ds) => {
                const d = domainBySlug.get(ds)!;
                const s = domainStats(d, p);
                const isOpen = open.has(d.slug);
                return (
                  <li className="station" data-tier={d.tier} data-status={s.status} key={d.slug}>
                    <button
                      type="button"
                      className="station-btn"
                      aria-expanded={isOpen}
                      aria-controls={`branch-${d.slug}`}
                      onClick={() => toggle(d.slug)}
                    >
                      <span className="station-dot" aria-hidden>
                        {s.status === 'done' && <Icon name="check" size={12} />}
                      </span>
                      <span className="station-text">
                        <span className="station-name">{d.title}</span>
                        <span className="station-meta">
                          {t('{done}/{written} done', { done: s.done, written: s.written })}
                          {s.total > s.written && t(' · {n} coming', { n: s.total - s.written })}
                        </span>
                      </span>
                      <span className="station-caret" aria-hidden>
                        <Icon name="down" size={16} />
                      </span>
                    </button>

                    {isOpen && (
                      <ol className="branch" id={`branch-${d.slug}`}>
                        {d.topics.map((tp) => (
                          <li className="topic" key={tp.slug}>
                            <span className="topic-title">{tp.title}</span>
                            <ul className="stops">
                              {tp.concepts.map((c) => {
                                const written = !!conceptBySlug.get(c.slug)?.content;
                                const status = p.concepts[c.slug] ?? 'none';
                                if (!written) {
                                  return (
                                    <li key={c.slug}>
                                      <span className="stop" data-status="soon">
                                        <span className="stop-dot" aria-hidden />
                                        <span className="stop-title">{c.title}</span>
                                        <span className="stop-tag">{t('soon')}</span>
                                      </span>
                                    </li>
                                  );
                                }
                                const isStart = noProgress && c.slug === writtenConcepts[0].slug;
                                return (
                                  <li key={c.slug}>
                                    <a
                                      className="stop"
                                      data-status={status}
                                      href={href.concept(c.slug)}
                                      aria-current={c.slug === current ? 'page' : undefined}
                                    >
                                      <span className="stop-dot" aria-hidden>
                                        {status === 'done' && <Icon name="check" size={10} />}
                                      </span>
                                      <span className="stop-title">{c.title}</span>
                                      {isStart && <span className="stop-tag start">{t('start here')}</span>}
                                      <span className="visually-hidden">
                                        {status === 'done' ? t(' (done)') : status === 'started' ? t(' (in progress)') : ''}
                                      </span>
                                    </a>
                                  </li>
                                );
                              })}
                            </ul>
                          </li>
                        ))}
                      </ol>
                    )}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>
    </nav>
  );
}
