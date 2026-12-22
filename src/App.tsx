import { useEffect, useRef, useState } from 'react';
import { conceptBySlug, writtenConcepts } from './content';
import { ConceptView } from './components/ConceptView';
import { Home, reviewQueue } from './components/Home';
import { Icon } from './components/Icon';
import { Practice } from './components/Practice';
import { RoadMap } from './components/RoadMap';
import { lang, setLang, t, type Lang } from './i18n';
import { useProgress } from './progress';
import { href, parseHash, useHash } from './router';

export default function App() {
  const hash = useHash();
  const route = parseHash(hash);
  const p = useProgress();
  const main = useRef<HTMLElement>(null);
  const queue = reviewQueue(p);
  const done = writtenConcepts.filter((c) => p.concepts[c.slug] === 'done').length;
  const conceptSlug = route.name === 'concept' ? route.slug : undefined;
  const page = route.name === 'concept' ? `${route.slug}/${route.tab}` : route.name;

  // New page (not a new question within one): start at the top, and name the page for the tab and screen readers.
  useEffect(() => {
    main.current?.scrollTo(0, 0);
    window.scrollTo(0, 0);
    const title = conceptSlug ? conceptBySlug.get(conceptSlug)?.title : route.name === 'review' ? t('Review') : undefined;
    document.title = title ? `${title} · Explain It` : 'Explain It';
  }, [page]);

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>
        {t('Skip to content')}
      </a>
      <header className="topbar">
        <a className="brand" href={href.home()}>
          <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
            <path d="M9 6v20M9 16h8a6 6 0 0 1 6 6v4" fill="none" stroke="var(--tier-a)" strokeWidth="3" strokeLinecap="round" />
            <circle cx="9" cy="9" r="3.5" fill="var(--surface)" stroke="var(--tier-a)" strokeWidth="2.5" />
            <circle cx="23" cy="24" r="3.5" fill="var(--surface)" stroke="var(--tier-b)" strokeWidth="2.5" />
          </svg>
          <span>Explain It</span>
        </a>
        <div className="topbar-right">
          <div className="lang-switch" role="group" aria-label={t('Language')}>
            {(['en', 'vi'] as Lang[]).map((l) => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <span className="topbar-progress" title={t('Concepts marked done')}>
            <span className="bar" aria-hidden>
              <span style={{ width: `${(done / writtenConcepts.length) * 100}%` }} />
            </span>
            <span>
              {done}/{writtenConcepts.length}
              <span className="visually-hidden">{t(' concepts done')}</span>
            </span>
          </span>
          <a className="topbar-review" href={href.review()} aria-current={route.name === 'review' ? 'page' : undefined}>
            <Icon name="repeat" size={16} />
            {t('Review')}
            {queue.length > 0 && <span className="badge">{queue.length}</span>}
          </a>
        </div>
      </header>

      <div className="shell" data-view={route.name}>
        <aside className="map-pane">
          <RoadMap current={conceptSlug} />
        </aside>
        <main className="content-pane" id="main" ref={main} tabIndex={-1}>
          <div className="content-inner">
            {route.name === 'home' && <Home />}
            {route.name === 'concept' && <ConceptView key={route.slug} slug={route.slug} tab={route.tab} q={route.q} />}
            {route.name === 'review' && <Review q={route.q} />}
          </div>
        </main>
      </div>
    </>
  );
}

function Review({ q }: { q?: string }) {
  const p = useProgress();
  // Freeze the list for this visit, so re-rating a question Solid does not reshuffle the session under you.
  const [sequence] = useState(() => reviewQueue(p));
  return (
    <div className="review">
      <header className="concept-head">
        <p className="crumbs">
          <a className="crumbs-map" href={href.home()}>
            <Icon name="map" size={16} /> {t('Map')}
          </a>
        </p>
        <h1>{t('Review')}</h1>
        <p className="lead">
          {t('Questions you rated Missed or Partial, oldest first. Answer them again from scratch; rate one Solid and it leaves the list.')}
        </p>
      </header>
      {sequence.length === 0 ? (
        <div className="empty-inline">
          <p>{t('Nothing to review yet. Questions you rate Missed or Partial will collect here.')}</p>
          <a className="btn primary" href={href.home()}>
            <Icon name="map" /> {t('Back to the roadmap')}
          </a>
        </div>
      ) : (
        <Practice
          sequence={sequence}
          current={q}
          hrefFor={(qs) => href.review(qs)}
          showConcept
          finish={
            <a className="btn primary" href={href.home()}>
              <Icon name="map" /> {t('Back to the roadmap')}
            </a>
          }
        />
      )}
    </div>
  );
}
