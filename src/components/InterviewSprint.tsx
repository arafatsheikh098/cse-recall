import { useEffect, useMemo, useState } from 'react';
import type { InterviewItem } from '../lib/types';
import { getProgress, update, useProgress } from '../lib/progress';
import { shuffle } from './Quiz';
import Html from './Html';

interface CourseOpt { slug: string; title: string; trackName: string }

const PRESETS: { label: string; courses: string[] }[] = [
  { label: 'Fresher core (DSA, OOP, OS, DBMS, Networks)', courses: ['data-structures', 'algorithms', 'oop', 'operating-systems', 'database-systems', 'computer-networks'] },
  { label: 'Backend / systems', courses: ['operating-systems', 'database-systems', 'computer-networks', 'distributed-cloud', 'software-engineering'] },
  { label: 'AI / ML roles', courses: ['machine-learning', 'artificial-intelligence', 'probability-statistics', 'linear-algebra', 'computer-vision', 'nlp'] },
];

export default function InterviewSprint({ dataUrl, courses }: { dataUrl: string; courses: CourseOpt[] }) {
  const p = useProgress();
  const [all, setAll] = useState<InterviewItem[] | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [onlyTodo, setOnlyTodo] = useState(true);
  const [deck, setDeck] = useState<InterviewItem[] | null>(null);
  const [pos, setPos] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch(dataUrl).then((r) => r.json()).then(setAll);
  }, []);

  const available = useMemo(() => new Set(all?.map((x) => x.course)), [all]);
  const usable = courses.filter((c) => available.has(c.slug));
  const pool = (all ?? []).filter(
    (x) => (picked.size === 0 || picked.has(x.course)) && (!onlyTodo || !getProgress().interviewKnown[`${x.course}/${x.id}`]),
  );

  const toggle = (slug: string) => {
    const next = new Set(picked);
    next.has(slug) ? next.delete(slug) : next.add(slug);
    setPicked(next);
  };

  if (!all) return <p className="text-slate-500">Loading questions…</p>;

  if (!deck) {
    return (
      <div className="card space-y-5 p-6">
        <div>
          <h2 className="font-semibold">Pick courses</h2>
          <p className="text-sm text-slate-500">None selected means all courses.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {PRESETS.map((pr) => (
              <button key={pr.label} className="btn-ghost !py-1 text-xs" onClick={() => setPicked(new Set(pr.courses.filter((c) => available.has(c))))}>
                {pr.label}
              </button>
            ))}
            <button className="btn-ghost !py-1 text-xs" onClick={() => setPicked(new Set())}>Clear</button>
          </div>
          <div className="mt-3 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {usable.map((c) => (
              <label key={c.slug} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
                <input type="checkbox" className="accent-accent-600" checked={picked.has(c.slug)} onChange={() => toggle(c.slug)} />
                {c.title}
              </label>
            ))}
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="accent-accent-600" checked={onlyTodo} onChange={(e) => setOnlyTodo(e.target.checked)} />
          Skip questions I already marked as confident
        </label>
        <button className="btn-primary" disabled={pool.length === 0} onClick={() => { setDeck(shuffle(pool)); setPos(0); setOpen(false); }}>
          Start sprint ({pool.length} questions)
        </button>
      </div>
    );
  }

  const x = deck[pos];
  if (!x) {
    return (
      <div className="card p-8 text-center">
        <h2 className="text-xl font-semibold">Sprint finished</h2>
        <p className="mt-2 text-slate-500">You went through {deck.length} questions.</p>
        <button className="btn-primary mt-5" onClick={() => setDeck(null)}>New sprint</button>
      </div>
    );
  }
  const k = `${x.course}/${x.id}`;
  const next = (confident: boolean) => {
    update((d) => {
      if (confident) d.interviewKnown[k] = Date.now();
      else delete d.interviewKnown[k];
    });
    setPos(pos + 1);
    setOpen(false);
  };

  return (
    <div>
      <div className="mb-3 flex justify-between text-sm text-slate-500">
        <span>{pos + 1} / {deck.length}</span>
        <button className="hover:underline" onClick={() => setDeck(null)}>End sprint</button>
      </div>
      <div className="card p-6 sm:p-8">
        <span className="chip">{x.courseTitle}</span>
        <Html className="mt-3 text-xl font-semibold" html={x.q} />
        {!open ? (
          <button className="btn-primary mt-6" onClick={() => setOpen(true)}>Show model answer</button>
        ) : (
          <>
            <hr className="my-5 border-slate-200 dark:border-slate-700" />
            <Html className="content" html={x.a} />
            {x.followUp && (
              <div className="mt-4 rounded-lg border-l-4 border-violet-400 bg-violet-50 px-4 py-2 dark:bg-violet-950/30">
                <p className="text-xs font-semibold uppercase tracking-wide text-violet-700 dark:text-violet-300">Likely follow-up</p>
                <Html className="content text-sm" html={x.followUp} />
              </div>
            )}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button className="btn-bad py-3" onClick={() => next(false)}>Need practice</button>
              <button className="btn-good py-3" onClick={() => next(true)}>Nailed it</button>
            </div>
          </>
        )}
      </div>
      <p className="mt-3 text-xs text-slate-400">{Object.keys(p.interviewKnown).length} questions marked confident overall.</p>
    </div>
  );
}
