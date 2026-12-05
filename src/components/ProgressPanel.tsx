import { useEffect, useRef, useState } from 'react';
import { exportProgress, importProgress, resetProgress, toggleBookmark, useProgress, weakTopics } from '../lib/progress';

export default function ProgressPanel({ titles, base }: { titles: Record<string, string>; base: string }) {
  const p = useProgress();
  const [mounted, setMounted] = useState(false);
  const [msg, setMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <p className="text-slate-500">Loading…</p>;

  const download = () => {
    const blob = new Blob([exportProgress()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `cse-recall-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg('Progress exported.');
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      importProgress(await f.text());
      setMsg('Progress imported.');
    } catch (err) {
      setMsg(`Import failed: ${(err as Error).message}`);
    }
    e.target.value = '';
  };

  const weak = weakTopics(p);
  const bookmarks = Object.entries(p.bookmarks).sort((a, b) => b[1].t - a[1].t);
  const counts = {
    reviewed: Object.keys(p.reviewed).length,
    cards: Object.keys(p.cards).length,
    mastered: Object.values(p.cards).filter((c) => c.box >= 4).length,
    answered: Object.keys(p.quiz).length,
    interview: Object.keys(p.interviewKnown).length,
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {[
          ['Sections reviewed', counts.reviewed],
          ['Cards studied', counts.cards],
          ['Cards mastered', counts.mastered],
          ['MCQs attempted', counts.answered],
          ['Interview Qs confident', counts.interview],
        ].map(([l, n]) => (
          <div key={l} className="card p-4">
            <div className="text-2xl font-bold tabular-nums">{n}</div>
            <div className="text-xs text-slate-500">{l}</div>
          </div>
        ))}
      </div>

      <div className="card p-5">
        <h2 className="font-semibold">Backup & sync</h2>
        <p className="mt-1 text-sm text-slate-500">Progress is saved in this browser only. Export it to move to another device or browser.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button className="btn-primary" onClick={download}>Export progress</button>
          <button className="btn-ghost" onClick={() => fileRef.current?.click()}>Import progress</button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onFile} />
          <button
            className="btn-ghost !text-rose-600"
            onClick={() => {
              if (confirm('Erase all progress in this browser? Export first if you want a backup.')) {
                resetProgress();
                setMsg('Progress reset.');
              }
            }}
          >
            Reset
          </button>
        </div>
        {msg && <p className="mt-3 text-sm" role="status">{msg}</p>}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-semibold">Weak topics</h2>
          <p className="mb-3 text-sm text-slate-500">Topics where your most recent answer was wrong.</p>
          {weak.length === 0 ? (
            <p className="text-sm text-slate-500">Nothing yet. Take a quiz first.</p>
          ) : (
            <ul className="space-y-1 text-sm">
              {weak.map((w) => (
                <li key={w.course + w.tag} className="flex justify-between gap-2">
                  <a className="hover:underline" href={`${base}/courses/${w.course}/notes`}>
                    {titles[w.course] ?? w.course}: <span className="text-slate-500">{w.tag}</span>
                  </a>
                  <span className="tabular-nums text-rose-600">{w.misses}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card p-5">
          <h2 className="mb-3 font-semibold">Bookmarks</h2>
          {bookmarks.length === 0 ? (
            <p className="text-sm text-slate-500">Use the Bookmark button on any course page.</p>
          ) : (
            <ul className="space-y-1 text-sm">
              {bookmarks.map(([k, b]) => (
                <li key={k} className="flex justify-between gap-2">
                  <a className="hover:underline" href={b.href}>{b.title}</a>
                  <button className="text-slate-400 hover:text-rose-600" aria-label={`Remove bookmark ${b.title}`} onClick={() => toggleBookmark(k, b.title, b.href)}>✕</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
