import { update, useProgress } from '../lib/progress';

/** "Mark as reviewed" checkbox for one notes section. */
export default function ReviewToggle({ sectionKey }: { sectionKey: string }) {
  const p = useProgress();
  const on = !!p.reviewed[sectionKey];
  return (
    <label className="no-print inline-flex cursor-pointer select-none items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
      <input
        type="checkbox"
        className="size-3.5 accent-emerald-600"
        checked={on}
        onChange={(e) =>
          update((d) => {
            if (e.target.checked) d.reviewed[sectionKey] = Date.now();
            else delete d.reviewed[sectionKey];
          })
        }
      />
      {on ? 'Reviewed' : 'Mark reviewed'}
    </label>
  );
}
