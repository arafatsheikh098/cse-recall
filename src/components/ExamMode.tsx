import { useEffect, useMemo, useState } from 'react';
import type { QuizItem } from '../lib/types';
import { getProgress } from '../lib/progress';
import Quiz, { shuffle } from './Quiz';

interface CourseOpt { slug: string; title: string; trackName: string }

const PRESETS: { label: string; courses: string[] }[] = [
  { label: 'Fresher core', courses: ['data-structures', 'algorithms', 'oop', 'operating-systems', 'database-systems', 'computer-networks'] },
  { label: 'Govt / bank IT written', courses: ['data-structures', 'operating-systems', 'database-systems', 'computer-networks', 'digital-logic', 'computer-architecture', 'software-engineering', 'information-security'] },
  { label: 'Theory & math', courses: ['discrete-math', 'theory-of-computation', 'compilers', 'graph-theory', 'probability-statistics'] },
];

type Source = 'all' | 'unseen' | 'missed';

export default function ExamMode({ dataUrl, courses }: { dataUrl: string; courses: CourseOpt[] }) {
  const [all, setAll] = useState<QuizItem[] | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [count, setCount] = useState(20);
  const [perQ, setPerQ] = useState(60);
  const [source, setSource] = useState<Source>('all');
  const [exam, setExam] = useState<QuizItem[] | null>(null);

  useEffect(() => {
    fetch(dataUrl).then((r) => r.json()).then(setAll);
  }, []);

  const available = useMemo(() => new Set(all?.map((x) => x.course)), [all]);
  const usable = courses.filter((c) => available.has(c.slug));

  const pool = useMemo(() => {
    if (!all) return [];
    const p = getProgress();
    return all.filter((x) => {
      if (picked.size && !picked.has(x.course)) return false;
      const s = p.quiz[`${x.course}/${x.id}`];
      if (source === 'unseen') return !s;
      if (source === 'missed') return !!s && !s.last;
      return true;
    });
  }, [all, picked, source]);

  const toggle = (slug: string) => {
    const next = new Set(picked);
    next.has(slug) ? next.delete(slug) : next.add(slug);
    setPicked(next);
  };

  if (!all) return <p className="text-slate-500">Loading question bank…</p>;

  if (exam) {
    return <Quiz key={exam.map((q) => q.id).join()} questions={exam} mode="exam" timeLimit={exam.length * perQ} onExit={() => setExam(null)} />;
  }

  const n = Math.min(count, pool.length);
  return (
    <div className="card space-y-6 p-6">
      <div>
        <h2 className="font-semibold">1. Courses</h2>
        <p className="text-sm text-slate-500">None selected means every course with a quiz ({all.length} questions in the bank).</p>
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

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm">
          <span className="mb-1 block font-semibold">2. Questions</span>
          <select className="btn-ghost w-full" value={count} onChange={(e) => setCount(+e.target.value)}>
            {[10, 20, 30, 50, 100].map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-semibold">3. Time per question</span>
          <select className="btn-ghost w-full" value={perQ} onChange={(e) => setPerQ(+e.target.value)}>
            <option value={36}>36 s (BCS/govt pace)</option>
            <option value={60}>60 s</option>
            <option value={90}>90 s</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-semibold">4. Question source</span>
          <select className="btn-ghost w-full" value={source} onChange={(e) => setSource(e.target.value as Source)}>
            <option value="all">Any question</option>
            <option value="unseen">Only ones I haven't tried</option>
            <option value="missed">Only ones I last got wrong</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button className="btn-primary" disabled={n === 0} onClick={() => setExam(shuffle(pool).slice(0, n))}>
          Start exam: {n} questions · {Math.round((n * perQ) / 60)} min
        </button>
        {pool.length < count && pool.length > 0 && <span className="text-sm text-slate-500">Only {pool.length} questions match.</span>}
        {pool.length === 0 && <span className="text-sm text-slate-500">No questions match these filters.</span>}
      </div>
    </div>
  );
}
