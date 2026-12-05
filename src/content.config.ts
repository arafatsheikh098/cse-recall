import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const BASE = './src/content/courses';
const courseOf = (entry: string) => entry.split('/')[0];
const fileOf = (entry: string) => entry.split('/').pop()!.replace(/\.(mdx?|ya?ml)$/, '');

/** <slug>/index.mdx: the Overview tab plus course-level lists. */
const courses = defineCollection({
  loader: glob({ base: BASE, pattern: '*/index.mdx', generateId: ({ entry }) => courseOf(entry) }),
  schema: z.object({
    summary: z.string(),
    prereqs: z.array(z.string()).default([]),
    /** What interviewers / examiners actually focus on in this course. */
    focus: z.array(z.string()).default([]),
    pitfalls: z
      .array(z.object({ mistake: z.string(), fix: z.string() }))
      .default([]),
  }),
});

/** <slug>/notes/NN-name.mdx: one revision section each, shown in `order`. */
const notes = defineCollection({
  loader: glob({
    base: BASE,
    pattern: '*/notes/*.mdx',
    generateId: ({ entry }) => `${courseOf(entry)}/${fileOf(entry)}`,
  }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
  }),
});

/** <slug>/cheatsheet.mdx and <slug>/problems.mdx */
const cheatsheets = defineCollection({
  loader: glob({ base: BASE, pattern: '*/cheatsheet.mdx', generateId: ({ entry }) => courseOf(entry) }),
  schema: z.looseObject({}),
});

const problems = defineCollection({
  loader: glob({ base: BASE, pattern: '*/problems.mdx', generateId: ({ entry }) => courseOf(entry) }),
  schema: z.looseObject({}),
});

const tags = z.array(z.string()).default([]);

/** <slug>/flashcards.yaml — `cards: [{ q, a, tags }]`. q/a are Markdown. */
const flashcards = defineCollection({
  loader: glob({ base: BASE, pattern: '*/flashcards.yaml', generateId: ({ entry }) => courseOf(entry) }),
  schema: z.object({
    cards: z.array(z.object({ q: z.string(), a: z.string(), tags })).min(1),
  }),
});

/** <slug>/quiz.yaml — `questions: [{ q, options, answer, explanation, difficulty, tags }]`. */
const quizzes = defineCollection({
  loader: glob({ base: BASE, pattern: '*/quiz.yaml', generateId: ({ entry }) => courseOf(entry) }),
  schema: z.object({
    questions: z
      .array(
        z
          .object({
            q: z.string(),
            options: z.array(z.string()).min(2).max(6),
            /** 0-based index of the correct option. */
            answer: z.number().int().min(0),
            explanation: z.string().min(1),
            difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
            tags,
          })
          .refine((v) => v.answer < v.options.length, {
            message: 'answer index is out of range for options',
          }),
      )
      .min(1),
  }),
});

/** <slug>/interview.yaml — `questions: [{ q, a, followUp?, tags }]`. */
const interviews = defineCollection({
  loader: glob({ base: BASE, pattern: '*/interview.yaml', generateId: ({ entry }) => courseOf(entry) }),
  schema: z.object({
    questions: z
      .array(z.object({ q: z.string(), a: z.string(), followUp: z.string().optional(), tags }))
      .min(1),
  }),
});

export const collections = { courses, notes, cheatsheets, problems, flashcards, quizzes, interviews };
