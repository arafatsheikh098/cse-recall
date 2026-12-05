// Client-side progress store. Everything lives in localStorage under one key,
// with export/import so progress can move between devices.
import { useSyncExternalStore } from 'react';

const KEY = 'cse-aio-progress-v1';
const EVENT = 'cse-aio-progress';

export interface CardState {
  /** Leitner box 1..5 */
  box: number;
  /** Epoch ms when the card is next due. */
  due: number;
}

export interface QuizState {
  correct: number;
  wrong: number;
  /** Was the most recent attempt correct? */
  last: boolean;
  t: number;
  tags: string[];
}

export interface Progress {
  v: 1;
  /** "<course>/<section>" -> when it was marked reviewed */
  reviewed: Record<string, number>;
  /** "<course>/<cardId>" */
  cards: Record<string, CardState>;
  /** "<course>/<questionId>" */
  quiz: Record<string, QuizState>;
  /** course slug -> best quiz score (0..100) */
  quizBest: Record<string, number>;
  /** "<course>/<interviewId>" -> marked as confident */
  interviewKnown: Record<string, number>;
  bookmarks: Record<string, { title: string; href: string; t: number }>;
  last: { title: string; href: string; t: number } | null;
}

const empty = (): Progress => ({
  v: 1,
  reviewed: {},
  cards: {},
  quiz: {},
  quizBest: {},
  interviewKnown: {},
  bookmarks: {},
  last: null,
});

let cache: Progress | null = null;

function read(): Progress {
  if (cache) return cache;
  if (typeof localStorage === 'undefined') return (cache = empty());
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? { ...empty(), ...JSON.parse(raw) } : empty();
  } catch {
    cache = empty();
  }
  return cache!;
}

function write(next: Progress) {
  cache = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(EVENT));
}

export function getProgress(): Progress {
  return read();
}

/** Immutable update helper: `update(p => { p.reviewed[k] = Date.now() })`. */
export function update(fn: (draft: Progress) => void) {
  const draft = structuredClone(read());
  fn(draft);
  write(draft);
}

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', onStorage);
  };
}

const serverSnapshot = empty();

/** React hook: re-renders when progress changes (also across tabs). */
export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, read, () => serverSnapshot);
}

// ---------- Spaced repetition (Leitner) ----------

const DAY = 24 * 60 * 60 * 1000;
/** Days until next review for boxes 1..5. */
export const BOX_INTERVAL_DAYS = [0, 1, 3, 7, 16];

export function gradeCard(key: string, knewIt: boolean) {
  update((p) => {
    const cur = p.cards[key] ?? { box: 1, due: 0 };
    const box = knewIt ? Math.min(cur.box + 1, 5) : 1;
    const days = BOX_INTERVAL_DAYS[box - 1];
    // Box-1 cards come back after 10 minutes, so a failed card repeats later in the session.
    p.cards[key] = { box, due: Date.now() + (days === 0 ? 10 * 60 * 1000 : days * DAY) };
  });
}

export function isDue(p: Progress, key: string, now = Date.now()) {
  const s = p.cards[key];
  return !s || s.due <= now;
}

export const isMastered = (p: Progress, key: string) => (p.cards[key]?.box ?? 0) >= 4;

// ---------- Quiz ----------

export function recordAnswer(key: string, correct: boolean, tags: string[]) {
  update((p) => {
    const cur = p.quiz[key] ?? { correct: 0, wrong: 0, last: false, t: 0, tags };
    p.quiz[key] = {
      correct: cur.correct + (correct ? 1 : 0),
      wrong: cur.wrong + (correct ? 0 : 1),
      last: correct,
      t: Date.now(),
      tags,
    };
  });
}

export function recordQuizScore(course: string, pct: number) {
  update((p) => {
    p.quizBest[course] = Math.max(p.quizBest[course] ?? 0, Math.round(pct));
  });
}

/** Topics whose most recent quiz attempt was wrong, most-missed first. */
export function weakTopics(p: Progress): { course: string; tag: string; misses: number }[] {
  const counts = new Map<string, number>();
  for (const [key, s] of Object.entries(p.quiz)) {
    if (s.last) continue;
    const course = key.split('/')[0];
    for (const tag of s.tags.length ? s.tags : ['general']) {
      const k = `${course}\u0000${tag}`;
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([k, misses]) => {
      const [course, tag] = k.split('\u0000');
      return { course, tag, misses };
    })
    .sort((a, b) => b.misses - a.misses);
}

// ---------- Misc ----------

export function setLastVisited(title: string, href: string) {
  update((p) => {
    p.last = { title, href, t: Date.now() };
  });
}

export function toggleBookmark(key: string, title: string, href: string) {
  update((p) => {
    if (p.bookmarks[key]) delete p.bookmarks[key];
    else p.bookmarks[key] = { title, href, t: Date.now() };
  });
}

export function exportProgress(): string {
  return JSON.stringify(read(), null, 2);
}

export function importProgress(json: string) {
  const parsed = JSON.parse(json);
  if (parsed?.v !== 1) throw new Error('Not a CSE Recall progress file (missing v: 1).');
  write({ ...empty(), ...parsed });
}

export function resetProgress() {
  write(empty());
}

/** Fraction 0..1 of a course's notes sections marked reviewed + flashcards mastered. */
export function courseCompletion(p: Progress, slug: string, sectionIds: string[], cardIds: string[]) {
  const total = sectionIds.length + cardIds.length;
  if (!total) return 0;
  const done =
    sectionIds.filter((id) => p.reviewed[id]).length +
    cardIds.filter((id) => isMastered(p, `${slug}/${id}`)).length;
  return done / total;
}
