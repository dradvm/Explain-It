import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { questionIndex, type ConceptEntry } from '../content';
import type { Difficulty, Intent, Question } from '../content/types';
import { t } from '../i18n';
import { progress, useProgress, type Rating } from '../progress';
import { href } from '../router';
import { Icon, type IconName } from './Icon';
import { Inline, Markdown } from './Markdown';

export const INTENT_LABEL: Record<Intent, string> = {
  Conceptual: t('Conceptual'),
  Application: t('Application'),
  CodeAnalysis: t('Code analysis'),
  Debugging: t('Debugging'),
  Design: t('Design'),
  Comparison: t('Comparison'),
  Scenario: t('Scenario'),
};
export const LEVEL_LABEL: Record<Difficulty, string> = { 1: t('Foundation'), 2: t('Applied'), 3: t('Reasoning') };
export const RATING_LABEL: Record<Rating, string> = { missed: t('Missed'), partial: t('Partial'), solid: t('Solid') };
const RATING_ICON: Record<Rating, IconName> = { missed: 'x', partial: 'minus', solid: 'check' };
const RATINGS: Rating[] = ['missed', 'partial', 'solid'];

const isTyping = (e: KeyboardEvent) => {
  const t = e.target as HTMLElement;
  return t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.isContentEditable;
};

interface PracticeProps {
  sequence: string[]; // top-level question slugs, in order
  current?: string; // question slug from the URL, or 'summary'
  hrefFor: (q?: string) => string;
  showConcept?: boolean; // review mode mixes concepts, so each question names its own
  finish?: ReactNode; // extra actions on the summary screen
}

export function Practice({ sequence, current, hrefFor, showConcept, finish }: PracticeProps) {
  const answers = useProgress().answers;

  if (sequence.length === 0) return null;
  if (current === 'summary') {
    return <Summary sequence={sequence} hrefFor={hrefFor} finish={finish} answers={answers} />;
  }

  const slug = current && questionIndex.has(current) ? current : sequence[0];
  const entry = questionIndex.get(slug)!;
  // A follow-up is not in the sequence: its position is its root question's.
  let root = entry.question;
  while (root.parent && !sequence.includes(root.slug)) root = questionIndex.get(root.parent)!.question;
  const pos = Math.max(0, sequence.indexOf(root.slug));
  const prev = pos > 0 ? hrefFor(sequence[pos - 1]) : undefined;
  const next = pos < sequence.length - 1 ? hrefFor(sequence[pos + 1]) : hrefFor('summary');

  return (
    <div className="practice">
      <PracticeNav sequence={sequence} pos={pos} hrefFor={hrefFor} answers={answers} />
      <QuestionCard
        key={slug}
        question={entry.question}
        concept={entry.concept}
        showConcept={showConcept}
        isFollowUp={slug !== root.slug}
        parentHref={entry.question.parent ? hrefFor(entry.question.parent) : undefined}
        hrefFor={hrefFor}
        prev={prev}
        next={next}
        nextLabel={pos < sequence.length - 1 ? t('Next question') : t('See summary')}
      />
    </div>
  );
}

function PracticeNav({
  sequence,
  pos,
  hrefFor,
  answers,
}: {
  sequence: string[];
  pos: number;
  hrefFor: (q?: string) => string;
  answers: ReturnType<typeof useProgress>['answers'];
}) {
  return (
    <div className="pnav">
      <span className="pnav-count">
        {t('Question {i} of {n}', { i: pos + 1, n: sequence.length })}
      </span>
      <ol className="pnav-dots">
        {sequence.map((s, i) => {
          const r = answers[s]?.rating;
          return (
            <li key={s}>
              <a
                href={hrefFor(s)}
                data-rating={r}
                aria-current={i === pos ? 'step' : undefined}
                aria-label={t('Question {i}', { i: i + 1 }) + (r ? t(', last rated {r}', { r: RATING_LABEL[r] }) : '')}
              >
                {r ? <Icon name={RATING_ICON[r]} size={16} /> : i + 1}
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

interface CardProps {
  question: Question;
  concept: ConceptEntry;
  showConcept?: boolean;
  isFollowUp: boolean;
  parentHref?: string;
  hrefFor: (q?: string) => string;
  prev?: string;
  next: string;
  nextLabel: string;
}

function QuestionCard({ question: q, concept, showConcept, isFollowUp, parentHref, hrefFor, prev, next, nextLabel }: CardProps) {
  const saved = useProgress().answers[q.slug];
  const isChoice = q.format !== 'OpenEnded';
  const [draft, setDraft] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [ticked, setTicked] = useState<number[]>([]);
  const [rating, setRating] = useState<Rating | null>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const ids = useId();

  const followUps = concept.content!.questions.filter((x) => x.parent === q.slug);

  const reveal = () => {
    setRevealed(true);
    if (isChoice && picked !== null) {
      const correct = q.choices![picked].correct;
      const r: Rating = correct ? 'solid' : 'missed';
      setRating(r);
      progress.answer(q.slug, r, correct ? q.keyPoints.map((_, i) => i) : []);
    }
    requestAnimationFrame(() => answerRef.current?.focus({ preventScroll: false }));
  };

  const rate = (r: Rating) => {
    setRating(r);
    progress.answer(q.slug, r, ticked);
  };

  const keyHandler = useRef<(e: KeyboardEvent) => void>(() => {});
  keyHandler.current = (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !revealed && (!isChoice || picked !== null)) {
      e.preventDefault();
      reveal();
      return;
    }
    if (isTyping(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (revealed && !isChoice && ['1', '2', '3'].includes(e.key)) rate(RATINGS[Number(e.key) - 1]);
    else if (e.key === 'ArrowRight' && revealed) window.location.hash = next;
    else if (e.key === 'ArrowLeft' && prev) window.location.hash = prev;
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => keyHandler.current(e);
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  return (
    <article className="qcard" aria-labelledby={`${ids}-prompt`}>
      <header className="qhead">
        {isFollowUp && (
          <a className="qfollow" href={parentHref}>
            <Icon name="reply" size={16} /> {t('Follow-up to the previous question')}
          </a>
        )}
        <div className="chips">
          <span className="chip">{INTENT_LABEL[q.intent]}</span>
          <span className="chip level" data-level={q.difficulty}>
            <span className="level-bars" aria-hidden>
              <i />
              <i />
              <i />
            </span>
            {LEVEL_LABEL[q.difficulty]}
          </span>
          {isChoice && <span className="chip quiet">{q.format === 'PredictOutput' ? t('Predict the output') : t('Choose one')}</span>}
          {saved && !rating && <span className="chip quiet">{t('Last time: {r}', { r: RATING_LABEL[saved.rating] })}</span>}
        </div>
        {showConcept && (
          <a className="qconcept" href={href.concept(concept.slug)}>
            <Icon name="book" size={15} /> {concept.title}
          </a>
        )}
      </header>

      <div id={`${ids}-prompt`} className="qprompt">
        <Markdown src={q.prompt} />
      </div>

      {isChoice ? (
        <fieldset className="choices" disabled={revealed}>
          <legend className="visually-hidden">{t('Choose an answer')}</legend>
          {q.choices!.map((c, i) => {
            const state = revealed ? (c.correct ? 'correct' : picked === i ? 'wrong' : 'other') : picked === i ? 'picked' : undefined;
            return (
              <label key={i} className="choice" data-state={state}>
                <input type="radio" name={`${ids}-choice`} checked={picked === i} onChange={() => setPicked(i)} />
                <span className="choice-mark" aria-hidden>
                  {state === 'correct' ? <Icon name="check" size={16} /> : state === 'wrong' ? <Icon name="x" size={16} /> : String.fromCharCode(65 + i)}
                </span>
                <span className="choice-body">
                  <span className="choice-text">
                    <Inline text={c.text} />
                  </span>
                  {revealed && c.explanation && (state === 'correct' || state === 'wrong') && (
                    <span className="choice-why">
                      <Inline text={c.explanation} />
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </fieldset>
      ) : (
        <div className="draft">
          <label htmlFor={`${ids}-draft`}>{t('Your answer')}</label>
          <textarea
            id={`${ids}-draft`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t('Explain it the way you would to an interviewer. A few sentences is enough.')}
            rows={5}
            readOnly={revealed}
          />
          {!revealed && (
            <p className="hint">{t('Writing first is the point: it shows you what you can explain and what you only recognise.')}</p>
          )}
        </div>
      )}

      {!revealed ? (
        <div className="qactions">
          <button type="button" className={isChoice || draft.trim() ? 'btn primary' : 'btn'} onClick={reveal} disabled={isChoice && picked === null}>
            <Icon name={isChoice ? 'check' : 'eye'} />
            {isChoice ? t('Check answer') : draft.trim() ? t('Reveal model answer') : t('Skip to the model answer')}
          </button>
          <kbd className="kbd-hint">Ctrl + Enter</kbd>
        </div>
      ) : (
        <div className="reveal" ref={answerRef} tabIndex={-1} aria-label={t('Model answer')}>
          {isChoice && (
            <p className="verdict" data-rating={rating}>
              <Icon name={rating === 'solid' ? 'check' : 'x'} />
              {rating === 'solid' ? t('Correct.') : t('Not quite.')}
            </p>
          )}
          <section className="answer">
            <h3>{t('Model answer')}</h3>
            <Markdown src={q.answer} />
          </section>

          <section className="keypoints">
            <h3>{isChoice ? t('Key points') : t('Key points: tick what you covered')}</h3>
            {isChoice ? (
              <ul>{q.keyPoints.map((k, i) => <li key={i}><Inline text={k} /></li>)}</ul>
            ) : (
              <ul className="checklist">
                {q.keyPoints.map((k, i) => (
                  <li key={i}>
                    <label>
                      <input
                        type="checkbox"
                        checked={ticked.includes(i)}
                        onChange={(e) => {
                          const n = e.target.checked ? [...ticked, i] : ticked.filter((x) => x !== i);
                          setTicked(n);
                          if (rating) progress.answer(q.slug, rating, n);
                        }}
                      />
                      <span className="check-box" aria-hidden>
                        <Icon name="check" size={16} />
                      </span>
                      <span>
                        <Inline text={k} />
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {q.mistakes && q.mistakes.length > 0 && (
            <section className="qmistakes">
              <h3>
                <Icon name="alert" size={16} /> {t('Common mistakes')}
              </h3>
              <ul>{q.mistakes.map((m, i) => <li key={i}><Inline text={m} /></li>)}</ul>
            </section>
          )}

          <p className="why">
            <strong>{t('Why interviewers ask this:')}</strong> <Inline text={q.why} />
          </p>

          {!isChoice && (
            <section className="rate" aria-labelledby={`${ids}-rate`}>
              <h3 id={`${ids}-rate`}>{t('How did your answer compare?')}</h3>
              <p className="rate-help">
                {t('You ticked {a} of {b} key points.', { a: ticked.length, b: q.keyPoints.length })}
              </p>
              <div className="rate-row" role="group" aria-labelledby={`${ids}-rate`}>
                {RATINGS.map((r, i) => (
                  <button
                    key={r}
                    type="button"
                    className="rate-btn"
                    data-rating={r}
                    aria-pressed={rating === r}
                    onClick={() => rate(r)}
                  >
                    <Icon name={RATING_ICON[r]} />
                    {RATING_LABEL[r]}
                    <kbd>{i + 1}</kbd>
                  </button>
                ))}
              </div>
              {rating && rating !== 'solid' && (
                <p className="rate-note">
                  <Icon name="repeat" size={15} /> {t('Saved to your review list.')}{' '}
                  <a href={href.concept(concept.slug)}>{t('Reread the lesson')}</a>
                </p>
              )}
            </section>
          )}

          {followUps.length > 0 && (
            <section className="followups">
              <h3>{t('The interviewer digs deeper')}</h3>
              {followUps.map((f) => (
                <a key={f.slug} className="followup" href={hrefFor(f.slug)}>
                  <Icon name="reply" />
                  <span>
                    <Inline text={firstLine(f.prompt)} />
                  </span>
                  <Icon name="arrow" />
                </a>
              ))}
            </section>
          )}
        </div>
      )}

      <footer className="qfoot">
        {prev ? (
          <a className="btn ghost" href={prev}>
            <Icon name="left" /> {t('Previous')}
          </a>
        ) : (
          <span />
        )}
        <a className={revealed ? 'btn primary' : 'btn ghost'} href={next}>
          {nextLabel} <Icon name="right" />
        </a>
      </footer>
    </article>
  );
}

function firstLine(md: string) {
  return md.split('\n').find((l) => l.trim() && !l.startsWith('```')) ?? md;
}

function Summary({
  sequence,
  hrefFor,
  finish,
  answers,
}: {
  sequence: string[];
  hrefFor: (q?: string) => string;
  finish?: ReactNode;
  answers: ReturnType<typeof useProgress>['answers'];
}) {
  const counts = { missed: 0, partial: 0, solid: 0, none: 0 };
  sequence.forEach((s) => counts[answers[s]?.rating ?? 'none']++);
  return (
    <section className="summary" aria-labelledby="summary-title">
      <h2 id="summary-title">{t('How this set went')}</h2>
      <p className="summary-line">
        {t('{s} solid, {p} partial, {m} missed', { s: counts.solid, p: counts.partial, m: counts.missed })}
        {counts.none > 0 && t(', {n} not answered', { n: counts.none })}
        {t('. Missed and partial questions wait for you in Review.')}
      </p>
      <ol className="summary-list">
        {sequence.map((s, i) => {
          const { question } = questionIndex.get(s)!;
          const r = answers[s]?.rating;
          return (
            <li key={s}>
              <a href={hrefFor(s)}>
                <span className="summary-n">{i + 1}</span>
                <span className="summary-q">
                  <Inline text={firstLine(question.prompt)} />
                </span>
                <span className="rating-tag" data-rating={r}>
                  {r ? RATING_LABEL[r] : t('Not answered')}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
      {finish && <div className="summary-actions">{finish}</div>}
    </section>
  );
}
