// Build-time helpers that join catalog metadata with course content.
import { getCollection, getEntry } from 'astro:content';
import { CATALOG, catalogEntry, trackById, type CatalogCourse } from '../data/catalog';
import { hashId, mdBlock, mdInline } from './md';
import type { CardItem, CourseSummary, InterviewItem, QuizItem } from './types';

export async function getCourseSlugs(): Promise<string[]> {
  const entries = await getCollection('courses');
  // Fail the build early if content exists for a slug the catalog doesn't know.
  entries.forEach((e) => catalogEntry(e.id));
  return entries.map((e) => e.id);
}

export async function getNotes(slug: string) {
  const all = await getCollection('notes', (n) => n.id.startsWith(`${slug}/`));
  return all.sort((a, b) => a.data.order - b.data.order);
}

/** Section id used for "mark as reviewed" progress: <slug>/<file-name>. */
export const sectionKey = (noteId: string) => noteId;

export async function getCards(slug: string): Promise<CardItem[]> {
  const entry = await getEntry('flashcards', slug);
  if (!entry) return [];
  return entry.data.cards.map((c) => ({
    id: hashId(c.q),
    q: mdBlock(c.q),
    a: mdBlock(c.a),
    tags: c.tags,
  }));
}

export async function getQuiz(slug: string): Promise<QuizItem[]> {
  const entry = await getEntry('quizzes', slug);
  if (!entry) return [];
  const meta = catalogEntry(slug);
  return entry.data.questions.map((x) => ({
    id: hashId(x.q),
    course: slug,
    courseTitle: meta.title,
    track: meta.track,
    q: mdBlock(x.q),
    options: x.options.map(mdInline),
    answer: x.answer,
    explanation: mdBlock(x.explanation),
    difficulty: x.difficulty,
    tags: x.tags,
  }));
}

export async function getInterview(slug: string): Promise<InterviewItem[]> {
  const entry = await getEntry('interviews', slug);
  if (!entry) return [];
  const meta = catalogEntry(slug);
  return entry.data.questions.map((x) => ({
    id: hashId(x.q),
    course: slug,
    courseTitle: meta.title,
    track: meta.track,
    q: mdInline(x.q),
    a: mdBlock(x.a),
    followUp: x.followUp ? mdBlock(x.followUp) : undefined,
    tags: x.tags,
  }));
}

/** Everything the dashboard needs, for every catalog course (written or not). */
export async function getCourseSummaries(): Promise<CourseSummary[]> {
  const available = new Set(await getCourseSlugs());
  const allNotes = await getCollection('notes');
  const allCards = await getCollection('flashcards');
  const allQuiz = await getCollection('quizzes');
  const allInterview = await getCollection('interviews');
  const courseEntries = await getCollection('courses');

  return CATALOG.map((c: CatalogCourse) => {
    const has = available.has(c.slug);
    return {
      ...c,
      trackName: trackById(c.track).name,
      trackColor: trackById(c.track).color,
      available: has,
      summary: courseEntries.find((e) => e.id === c.slug)?.data.summary ?? '',
      sectionIds: allNotes.filter((n) => n.id.startsWith(`${c.slug}/`)).map((n) => n.id),
      cardIds: (allCards.find((f) => f.id === c.slug)?.data.cards ?? []).map((x) => hashId(x.q)),
      questionCount: allQuiz.find((q) => q.id === c.slug)?.data.questions.length ?? 0,
      interviewCount: allInterview.find((q) => q.id === c.slug)?.data.questions.length ?? 0,
    };
  });
}
