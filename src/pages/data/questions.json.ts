import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getQuiz } from '../../lib/courses';

/** The whole MCQ bank, fetched by exam mode. */
export const GET: APIRoute = async () => {
  const entries = await getCollection('quizzes');
  const all = (await Promise.all(entries.map((e) => getQuiz(e.id)))).flat();
  return new Response(JSON.stringify(all), { headers: { 'Content-Type': 'application/json' } });
};
