import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getInterview } from '../../lib/courses';

/** All interview Q&A, fetched by the interview sprint. */
export const GET: APIRoute = async () => {
  const entries = await getCollection('interviews');
  const all = (await Promise.all(entries.map((e) => getInterview(e.id)))).flat();
  return new Response(JSON.stringify(all), { headers: { 'Content-Type': 'application/json' } });
};
