import { useEffect, useMemo, useState } from 'react';
import type { CourseSummary } from '../lib/types';
import type { Track } from '../data/catalog';
import { courseCompletion, isDue, useProgress, weakTopics } from '../lib/progress';
import ProgressRing from './ProgressRing';

const SEM = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];

interface Props {
  courses: CourseSummary[];
  tracks: Track[];
  base: string;
}

export default function Dashboard({ courses, tracks, base }: Props) {
  const p = useProgress();
  const [mounted, setMounted] = useState(false);
  const [view, setView] = useState<'track' | 'semester'>('track');
  useEffect(() => {
    setMounted(true);
    const v = localStorage.getItem('cse-aio-view');
    if (v === 'semester') setView('semester');
  }, []);
  const changeView = (v: 'track' | 'semester') => {
    setView(v);
    localStorage.setItem('cse-aio-view', v);
  };

  const href = (path: string) => `${base}${path}`;
  const titleOf = (slug: string) => courses.find((c) => c.slug === slug)?.title ?? slug;

  const stats = useMemo(() => {
    const live = courses.filter((c) => c.available);
    const sections = live.reduce((n, c) => n + c.sectionIds.length, 0);
    const reviewed = live.reduce((n, c) => n + c.sectionIds.filter((id) => p.reviewed[id]).length, 0);
    const due = live.flatMap((c) => c.cardIds.filter((id) => isDue(p, `${c.slug}/${id}`)).map(() => c.slug));
    const dueBy = new Map<string, number>();
    due.forEach((s) => dueBy.set(s, (dueBy.get(s) ?? 0) + 1));
    const bests = Object.values(p.quizBest);
    return {
      live: live.length,
      sections,
      reviewed,
      due: due.length,
      dueBy: [...dueBy.entries()].sort((a, b) => b[1] - a[1]),
      quizAvg: bests.length ? Math.round(bests.reduce((a, b) => a + b, 0) / bests.length) : null,
    };
  }, [p, courses]);

  const weak = useMemo(() => weakTopics(p).slice(0, 6), [p]);
  const bookmarks = Object.values(p.bookmarks).sort((a, b) => b.t - a.t).slice(0, 6);

  const groups =
    view === 'track'
      ? tracks
          .map((t) => ({ key: t.id, title: t.name, blurb: t.blurb, color: t.color, link: href(`/tracks/${t.id}`), items: courses.filter((c) => c.track === t.id) }))
          .filter((g) => g.items.length)
      : SEM.map((s, i) => ({ key: s, title: `${s} semester`, blurb: '', color: '#4f46e5', link: href(`/semesters/${i + 1}`), items: courses.filter((c) => c.semester === i + 1) })).filter(
          (g) => g.items.length,
        );

  const v = (x: number | string) => (mounted ? x : '–');

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Courses ready" value={`${stats.live} / ${courses.length}`} />
        <Stat label="Sections reviewed" value={v(`${stats.reviewed} / ${stats.sections}`)} />
        <Stat label="Flashcards due" value={v(stats.due)} />
        <Stat label="Avg best quiz score" value={v(stats.quizAvg === null ? '—' : `${stats.quizAvg}%`)} />
      </div>

      {/* Today */}
      {mounted && (p.last || stats.due > 0 || weak.length > 0 || bookmarks.length > 0) && (
        <div className="grid items-start gap-4 lg:grid-cols-3">
          {p.last && (
            <a href={p.last.href} className="card block p-5 transition hover:shadow-md">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Continue where you left off</p>
              <p className="mt-1 font-semibold text-accent-700 dark:text-accent-100">{p.last.title} →</p>
            </a>
          )}
          {stats.due > 0 && (
            <div className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Flashcards due today</p>
              <ul className="mt-2 space-y-1 text-sm">
                {stats.dueBy.slice(0, 4).map(([slug, n]) => (
                  <li key={slug} className="flex justify-between">
                    <a className="hover:underline" href={href(`/courses/${slug}/flashcards`)}>{titleOf(slug)}</a>
                    <span className="tabular-nums text-slate-500">{n}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {weak.length > 0 && (
            <div className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Weak topics (last quiz attempt wrong)</p>
              <ul className="mt-2 space-y-1 text-sm">
                {weak.map((w) => (
                  <li key={w.course + w.tag} className="flex justify-between gap-2">
                    <a className="truncate hover:underline" href={href(`/courses/${w.course}/notes`)}>
                      {titleOf(w.course)}: <span className="text-slate-500">{w.tag}</span>
                    </a>
                    <span className="tabular-nums text-rose-600">{w.misses}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {bookmarks.length > 0 && (
            <div className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Bookmarks</p>
              <ul className="mt-2 space-y-1 text-sm">
                {bookmarks.map((b) => (
                  <li key={b.href}><a className="hover:underline" href={b.href}>{b.title}</a></li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Courses */}
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Your courses</h2>
          <div className="inline-flex rounded-lg border border-slate-300 p-0.5 text-sm dark:border-slate-700" role="tablist">
            {(['track', 'semester'] as const).map((k) => (
              <button
                key={k}
                role="tab"
                aria-selected={view === k}
                onClick={() => changeView(k)}
                className={`rounded-md px-3 py-1 font-medium ${view === k ? 'bg-accent-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
              >
                By {k}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-8">
          {groups.map((g) => (
            <section key={g.key}>
              <div className="mb-3 flex items-baseline gap-3">
                <h3 className="flex items-center gap-2 font-semibold">
                  <span className="size-2.5 rounded-full" style={{ background: g.color }} />
                  <a href={g.link} className="hover:underline">{g.title}</a>
                </h3>
                {g.blurb && <p className="hidden text-sm text-slate-500 sm:block">{g.blurb}</p>}
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {g.items.map((c) => (
                  <CourseCard key={c.slug} c={c} href={href(`/courses/${c.slug}`)} pct={mounted ? courseCompletion(p, c.slug, c.sectionIds, c.cardIds) : 0} best={mounted ? p.quizBest[c.slug] : undefined} showTrack={view === 'semester'} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card p-4">
      <div className="text-2xl font-bold tabular-nums">{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  );
}

export function CourseCard({ c, href, pct, best, showTrack }: { c: CourseSummary; href: string; pct: number; best?: number; showTrack?: boolean }) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold leading-snug">{c.title}</p>
          <p className="mt-0.5 truncate text-xs text-slate-500">
            {c.codes.join(' · ')} · Sem {c.semester}
            {showTrack && ` · ${c.trackName}`}
          </p>
        </div>
        {c.available ? <ProgressRing value={pct} color={c.trackColor} /> : <span className="chip shrink-0">Coming soon</span>}
      </div>
      {c.available && (
        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
          <span className="chip">{c.sectionIds.length} sections</span>
          <span className="chip">{c.cardIds.length} cards</span>
          <span className="chip">{c.questionCount} MCQs</span>
          <span className="chip">{c.interviewCount} interview Qs</span>
          {best !== undefined && <span className="chip !text-emerald-700 dark:!text-emerald-300">Best {best}%</span>}
        </div>
      )}
      <div className="mt-3 flex items-center gap-1 text-[11px] text-slate-400" title="Interview / exam weight">
        Interview weight
        <span className="tracking-tighter" style={{ color: c.trackColor }}>{'●'.repeat(c.interviewWeight)}</span>
        <span className="tracking-tighter text-slate-300 dark:text-slate-700">{'●'.repeat(5 - c.interviewWeight)}</span>
      </div>
    </>
  );
  return c.available ? (
    <a href={href} className="card block p-4 transition hover:-translate-y-0.5 hover:shadow-md">{body}</a>
  ) : (
    <div className="card p-4 opacity-60">{body}</div>
  );
}
