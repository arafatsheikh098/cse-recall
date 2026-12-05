import { useEffect, useMemo, useState } from 'react';
import type { CardItem } from '../lib/types';
import { BOX_INTERVAL_DAYS, getProgress, gradeCard, isDue, useProgress } from '../lib/progress';
import Html from './Html';

type Mode = 'due' | 'all';

const shuffle = <T,>(xs: T[]) => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export default function Flashcards({ course, cards }: { course: string; cards: CardItem[] }) {
  const p = useProgress();
  const key = (c: CardItem) => `${course}/${c.id}`;
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<Mode>('due');
  const [queue, setQueue] = useState<CardItem[] | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [stats, setStats] = useState({ good: 0, again: 0 });

  useEffect(() => setMounted(true), []);

  const dueCount = useMemo(() => cards.filter((c) => isDue(p, key(c))).length, [p, cards]);
  const boxes = useMemo(() => {
    const b = [0, 0, 0, 0, 0, 0]; // index 0 = new
    cards.forEach((c) => b[p.cards[key(c)]?.box ?? 0]++);
    return b;
  }, [p, cards]);

  const start = (m: Mode) => {
    const prog = getProgress();
    const pool = m === 'due' ? cards.filter((c) => isDue(prog, key(c))) : cards;
    setMode(m);
    setQueue(shuffle(pool));
    setFlipped(false);
    setStats({ good: 0, again: 0 });
  };

  const current = queue?.[0];

  const grade = (knew: boolean) => {
    if (!current || !queue) return;
    gradeCard(key(current), knew);
    setStats((s) => (knew ? { ...s, good: s.good + 1 } : { ...s, again: s.again + 1 }));
    // A missed card goes to the back of this session's queue so you see it again.
    setQueue(knew ? queue.slice(1) : [...queue.slice(1), current]);
    setFlipped(false);
  };

  useEffect(() => {
    if (!current) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input,textarea,select')) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped && (e.key === '1' || e.key === 'ArrowLeft')) grade(false);
      else if (flipped && (e.key === '2' || e.key === 'ArrowRight')) grade(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // ----- Start screen -----
  if (!queue) {
    return (
      <div className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Spaced-repetition flashcards</h2>
            <p className="mt-1 text-sm text-slate-500">
              Cards you know move up a box and come back later (after {BOX_INTERVAL_DAYS.slice(1).join(', ')} days). Cards you miss go back to box 1.
            </p>
          </div>
          <div className="flex gap-2">
            <button className="btn-primary" disabled={!mounted || dueCount === 0} onClick={() => start('due')}>
              Review due ({mounted ? dueCount : '…'})
            </button>
            <button className="btn-ghost" onClick={() => start('all')}>
              Drill all {cards.length}
            </button>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-6 gap-2 text-center text-xs">
          {['New', 'Box 1', 'Box 2', 'Box 3', 'Box 4', 'Box 5'].map((label, i) => (
            <div key={label} className="rounded-lg bg-slate-100 py-2 dark:bg-slate-800">
              <div className="text-lg font-semibold tabular-nums">{mounted ? boxes[i] : '–'}</div>
              <div className="text-slate-500">{label}</div>
            </div>
          ))}
        </div>
        {mounted && dueCount === 0 && (
          <p className="mt-4 text-sm text-emerald-700 dark:text-emerald-400">Nothing due right now. Come back later, or drill all cards.</p>
        )}
      </div>
    );
  }

  // ----- Finished -----
  if (!current) {
    return (
      <div className="card p-8 text-center">
        <h2 className="text-xl font-semibold">Session complete</h2>
        <p className="mt-2 text-slate-500">
          {stats.good} remembered · {stats.again} to repeat
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <button className="btn-primary" onClick={() => setQueue(null)}>Back</button>
          <button className="btn-ghost" onClick={() => start('all')}>Drill all again</button>
        </div>
      </div>
    );
  }

  // ----- Card -----
  const done = stats.good;
  const total = done + queue.length;
  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-sm text-slate-500">
        <span>
          {mode === 'due' ? 'Due review' : 'Drill'} · {done}/{total}
        </span>
        <button className="hover:underline" onClick={() => setQueue(null)}>End session</button>
      </div>
      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div className="h-full bg-accent-600 transition-all" style={{ width: `${(done / total) * 100}%` }} />
      </div>
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="card block min-h-64 w-full cursor-pointer p-6 text-left transition hover:shadow-md sm:p-8"
        aria-label={flipped ? 'Show question' : 'Show answer'}
      >
        <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          {flipped ? 'Answer' : 'Question'}
        </div>
        <Html className="content text-lg" html={current.q} />
        {flipped && (
          <>
            <hr className="my-5 border-slate-200 dark:border-slate-700" />
            <Html className="content" html={current.a} />
          </>
        )}
        {!flipped && <p className="mt-6 text-sm text-slate-400">Click or press Space to reveal</p>}
      </button>
      {flipped && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button className="btn-bad py-3" onClick={() => grade(false)}>
            Again <kbd className="opacity-70">1</kbd>
          </button>
          <button className="btn-good py-3" onClick={() => grade(true)}>
            Got it <kbd className="opacity-70">2</kbd>
          </button>
        </div>
      )}
    </div>
  );
}
