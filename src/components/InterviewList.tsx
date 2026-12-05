import { useEffect, useState } from 'react';
import type { InterviewItem } from '../lib/types';
import { update, useProgress } from '../lib/progress';
import Html from './Html';

/** All interview questions for one course, answers hidden until opened. */
export default function InterviewList({ items }: { items: InterviewItem[] }) {
  const p = useProgress();
  const [mounted, setMounted] = useState(false);
  const [filter, setFilter] = useState<'all' | 'todo'>('all');
  const [openAll, setOpenAll] = useState(false);
  useEffect(() => setMounted(true), []);

  const key = (x: InterviewItem) => `${x.course}/${x.id}`;
  const known = items.filter((x) => p.interviewKnown[key(x)]).length;
  const shown = filter === 'all' ? items : items.filter((x) => !p.interviewKnown[key(x)]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          Say your answer out loud first, then open the model answer. {mounted && <strong className="text-slate-700 dark:text-slate-300">{known}/{items.length} confident.</strong>}
        </p>
        <div className="flex gap-2 text-sm">
          <select className="btn-ghost" value={filter} onChange={(e) => setFilter(e.target.value as 'all' | 'todo')} aria-label="Filter questions">
            <option value="all">All questions</option>
            <option value="todo">Not yet confident</option>
          </select>
          <button className="btn-ghost" onClick={() => setOpenAll((v) => !v)}>{openAll ? 'Collapse all' : 'Expand all'}</button>
        </div>
      </div>
      <ol className="space-y-3">
        {shown.map((x) => {
          const k = key(x);
          const on = !!p.interviewKnown[k];
          return (
            <li key={`${x.id}-${openAll}`}>
              <details open={openAll} className="card group overflow-hidden">
                <summary className="flex cursor-pointer list-none items-start gap-3 p-4 font-medium hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <span className="mt-0.5 text-slate-400 transition group-open:rotate-90">▸</span>
                  <Html inline className="flex-1" html={x.q} />
                  {mounted && on && <span className="chip !border-emerald-300 !bg-emerald-50 !text-emerald-700 dark:!bg-emerald-950 dark:!text-emerald-300">confident</span>}
                </summary>
                <div className="border-t border-slate-200 px-4 py-4 pl-10 dark:border-slate-800">
                  <Html className="content" html={x.a} />
                  {x.followUp && (
                    <div className="mt-4 rounded-lg border-l-4 border-violet-400 bg-violet-50 px-4 py-2 dark:bg-violet-950/30">
                      <p className="text-xs font-semibold uppercase tracking-wide text-violet-700 dark:text-violet-300">Likely follow-up</p>
                      <Html className="content text-sm" html={x.followUp} />
                    </div>
                  )}
                  <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="accent-emerald-600"
                      checked={on}
                      onChange={(e) =>
                        update((d) => {
                          if (e.target.checked) d.interviewKnown[k] = Date.now();
                          else delete d.interviewKnown[k];
                        })
                      }
                    />
                    I can answer this confidently
                  </label>
                </div>
              </details>
            </li>
          );
        })}
      </ol>
      {shown.length === 0 && <p className="card p-6 text-center text-slate-500">You marked every question as confident. Nice.</p>}
    </div>
  );
}
