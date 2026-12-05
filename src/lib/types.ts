import type { CatalogCourse } from '../data/catalog';

/** Shapes passed from Astro pages into React islands (all HTML is pre-rendered at build time). */

export interface CardItem {
  id: string;
  q: string;
  a: string;
  tags: string[];
}

export interface QuizItem {
  id: string;
  course: string;
  courseTitle: string;
  track: string;
  q: string;
  options: string[];
  answer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
}

export interface InterviewItem {
  id: string;
  course: string;
  courseTitle: string;
  track: string;
  q: string;
  a: string;
  followUp?: string;
  tags: string[];
}

export interface CourseSummary extends CatalogCourse {
  trackName: string;
  trackColor: string;
  available: boolean;
  summary: string;
  sectionIds: string[];
  cardIds: string[];
  questionCount: number;
  interviewCount: number;
}
