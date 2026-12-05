import { useEffect, useMemo, useState } from 'react';
import type { QuizItem } from '../lib/types';
import { recordAnswer, recordQuizScore } from '../lib/progress';
import Html from './Html';

export const shuffle = <T,>(xs: T[]) => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const LETTERS = 'ABCDEF';
const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

interface Props {
  questions: QuizItem[];
  /** practice: feedback after each answer. exam: feedback only after submitting. */
  mode: 'practice' | 'exam';
  /** Exam time limit in seconds (exam mode only). */
  timeLimit?: number;
  /** When set, the score is recorded as this course's best quiz score. */
  course?: string;
  onExit?: () => void;
}

export default function Quiz({ questions, mode, timeLimit, course, onExit }: Props) {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [submitted, setSubmitted] = useState(false);
  const [left, setLeft] = useState(timeLimit ?? 0);
  const [showResults, setShowResults] = useState(true);

  const q = questions[i];
  const chosen = answers[i];
  const revealed = mode === 'practice' ? chosen !== null : submitted;

  const submit = () => {
    if (submitted) return;
    setSubmitted(true);
    let correct = 0;
    questions.forEach((x, k) => {
      const ok = answers[k] === x.answer;
      if (ok) correct++;
      // In exam mode, record every question once at submit (blank = wrong).
      if (mode === 'exam') recordAnswer(`${x.course}/${x.id}`, ok, x.tags);
    });
    if (course) recordQuizScore(course, (correct / questions.length) * 100);
  };

  // Exam timer
  useEffect(() => {
    if (mode !== 'exam' || !timeLimit || submitted) return;
    if (left <= 0) {
      submit();
      return;
    }
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left, submitted]);

  const choose = (opt: number) => {
    if (submitted || (mode === 'practice' && chosen !== null)) return;
    const next = [...answers];
    next[i] = opt;
    setAnswers(next);
    if (mode === 'practice') recordAnswer(`${q.course}/${q.id}`, opt === q.answer, q.tags);
  };

  const last = i === questions.length - 1;
  const answeredCount = answers.filter((a) => a !== null).length;

  // Keyboard: A-F / 1-6 to choose, Enter / → for next, ← for previous
  useEffect(() => {
    if (submitted && showResults) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input,textarea,select,button')) return;
      const k = e.key.toUpperCase();
      const idx = LETTERS.indexOf(k) >= 0 ? LETTERS.indexOf(k) : '123456'.indexOf(k);
      if (idx >= 0 && idx < q.options.length) choose(idx);
      else if ((e.key === 'Enter' || e.key === 'ArrowRight') && !last) setI(i + 1);
      else if (e.key === 'ArrowLeft' && i > 0) setI(i - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // ---------- Results ----------
  const results = useMemo(() => {
    if (!submitted) return null;
    const correct = questions.filter((x, k) => answers[k] === x.answer).length;
    const by = (keyOf: (x: QuizItem) => string[]) => {
      const m = new Map<string, { ok: number; n: number }>();
      questions.forEach((x, k) =>
        keyOf(x).forEach((key) => {
          const cur = m.get(key) ?? { ok: 0, n: 0 };
          cur.n++;
          if (answers[k] === x.answer) cur.ok++;
          m.set(key, cur);
        }),
      );
      return [...m.entries()].sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n);
    };
    return {
      correct,
      pct: Math.round((correct / questions.length) * 100),
      byCourse: by((x) => [x.courseTitle]),
      byTag: by((x) => (x.tags.length ? x.tags : ['general'])),
    };
  }, [submitted]);

  if (submitted && results && showResults) {
    const multiCourse = results.byCourse.length > 1;
    return (
      <div className="space-y-6">
        <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <h2 className="text-xl font-semibold">
              Score: {results.correct}/{questions.length} ({results.pct}%)
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {results.pct >= 80 ? 'Strong. Review the misses below and move on.' : results.pct >= 50 ? 'Decent. Re-read the notes for your weakest topics.' : 'Needs work. Go through the notes and flashcards, then retry.'}
            </p>
          </div>
          <div className="flex gap-2">
            <button className="btn-primary" onClick={() => { setShowResults(false); setI(0); }}>Review answers</button>
            {onExit && <button className="btn-ghost" onClick={onExit}>New quiz</button>}
          </div>
        </div>
        <div className={`grid gap-4 ${multiCourse ? 'md:grid-cols-2' : ''}`}>
          {multiCourse && <Breakdown title="By course" rows={results.byCourse} />}
          <Breakdown title="By topic (weakest first)" rows={results.byTag} />
        </div>
      </div>
    );
  }

  // ---------- Question ----------
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
        <span>
          Question {i + 1} of {questions.length}
          {mode === 'exam' && !submitted && ` · ${answeredCount} answered`}
        </span>
        <span className="flex items-center gap-3">
          {mode === 'exam' && timeLimit && !submitted && (
            <span className={`font-mono tabular-nums ${left < 60 ? 'text-rose-600' : ''}`}>⏱ {fmtTime(left)}</span>
          )}
          {submitted && <button className="hover:underline" onClick={() => setShowResults(true)}>Back to results</button>}
        </span>
      </div>

      {mode === 'exam' && (
        <div className="mb-4 flex flex-wrap gap-1" aria-label="Question palette">
          {questions.map((x, k) => {
            const state = submitted ? (answers[k] === x.answer ? 'ok' : 'bad') : answers[k] !== null ? 'done' : 'todo';
            return (
              <button
                key={k}
                onClick={() => setI(k)}
                aria-label={`Go to question ${k + 1}`}
                className={`size-7 rounded text-xs font-medium tabular-nums ${k === i ? 'ring-2 ring-accent-500' : ''} ${
                  state === 'ok' ? 'bg-emerald-500 text-white' : state === 'bad' ? 'bg-rose-500 text-white' : state === 'done' ? 'bg-accent-600 text-white' : 'bg-slate-200 dark:bg-slate-800'
                }`}
              >
                {k + 1}
              </button>
            );
          })}
        </div>
      )}

      <div className="card p-5 sm:p-7">
        <div className="mb-3 flex flex-wrap gap-1.5 text-xs">
          {mode === 'exam' && <span className="chip">{q.courseTitle}</span>}
          <span className="chip capitalize">{q.difficulty}</span>
          {q.tags.map((t) => <span key={t} className="chip">{t}</span>)}
        </div>
        <Html className="content text-[1.05rem] font-medium" html={q.q} />
        <ul className="mt-5 space-y-2">
          {q.options.map((opt, k) => {
            const isChosen = chosen === k;
            const isRight = k === q.answer;
            let cls = 'border-slate-200 hover:border-accent-500 hover:bg-accent-50 dark:border-slate-700 dark:hover:bg-slate-800';
            if (revealed && isRight) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40';
            else if (revealed && isChosen) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40';
            else if (!revealed && isChosen) cls = 'border-accent-600 bg-accent-50 dark:bg-accent-600/20';
            return (
              <li key={k}>
                <button
                  type="button"
                  disabled={revealed && mode === 'practice'}
                  onClick={() => choose(k)}
                  className={`flex w-full items-start gap-3 rounded-lg border-2 px-4 py-3 text-left transition disabled:cursor-default ${cls}`}
                >
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-bold dark:bg-slate-800">{LETTERS[k]}</span>
                  <Html inline className="content flex-1" html={opt} />
                  {revealed && isRight && <span className="text-emerald-600" aria-label="Correct answer">✓</span>}
                  {revealed && isChosen && !isRight && <span className="text-rose-600" aria-label="Your answer">✗</span>}
                </button>
              </li>
            );
          })}
        </ul>
        {revealed && (
          <div className="mt-5 rounded-lg bg-slate-50 p-4 dark:bg-slate-800/60">
            <p className={`mb-1 text-sm font-semibold ${chosen === q.answer ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
              {chosen === q.answer ? 'Correct' : chosen === null ? `Not answered. Correct: ${LETTERS[q.answer]}` : `Incorrect. Correct: ${LETTERS[q.answer]}`}
            </p>
            <Html className="content text-sm" html={q.explanation} />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <button className="btn-ghost" disabled={i === 0} onClick={() => setI(i - 1)}>← Previous</button>
        {!last && (
          <button className="btn-primary" disabled={mode === 'practice' && chosen === null} onClick={() => setI(i + 1)}>
            Next →
          </button>
        )}
        {last && !submitted && (
          <button
            className="btn-primary"
            disabled={mode === 'practice' && chosen === null}
            onClick={() => {
              if (mode === 'exam' && answeredCount < questions.length && !confirm(`${questions.length - answeredCount} unanswered. Submit anyway?`)) return;
              submit();
            }}
          >
            {mode === 'exam' ? 'Submit exam' : 'See results'}
          </button>
        )}
        {last && submitted && <button className="btn-primary" onClick={() => setShowResults(true)}>Results</button>}
      </div>
      {mode === 'exam' && !submitted && !last && (
        <div className="mt-3 text-right">
          <button className="text-sm text-slate-500 hover:underline" onClick={() => confirm('Submit the exam now?') && submit()}>
            Submit early
          </button>
        </div>
      )}
    </div>
  );
}

function Breakdown({ title, rows }: { title: string; rows: [string, { ok: number; n: number }][] }) {
  return (
    <div className="card p-5">
      <h3 className="mb-3 font-semibold">{title}</h3>
      <ul className="space-y-2.5">
        {rows.map(([name, { ok, n }]) => {
          const pct = Math.round((ok / n) * 100);
          return (
            <li key={name} className="text-sm">
              <div className="mb-1 flex justify-between gap-2">
                <span className="truncate">{name}</span>
                <span className="tabular-nums text-slate-500">{ok}/{n}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className={`h-full ${pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${pct}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
