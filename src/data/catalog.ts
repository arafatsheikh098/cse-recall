// Single source of truth for course metadata.
// Course *content* lives in src/content/courses/<slug>/; a catalog entry without
// content is shown as "coming soon".

export type TrackId =
  | 'programming'
  | 'dsa'
  | 'math'
  | 'systems'
  | 'databases'
  | 'networking'
  | 'software'
  | 'theory'
  | 'ai'
  | 'security'
  | 'electives';

export interface Track {
  id: TrackId;
  name: string;
  blurb: string;
  /** Tailwind-friendly accent hue, used for the track badge and ring. */
  color: string;
}

export const TRACKS: Track[] = [
  { id: 'dsa', name: 'Data Structures & Algorithms', blurb: 'The heaviest-weighted topic in every coding interview.', color: '#2563eb' },
  { id: 'programming', name: 'Programming Foundations', blurb: 'C, OOP and how computers run programs.', color: '#0891b2' },
  { id: 'systems', name: 'Computer Systems', blurb: 'From logic gates to the operating system.', color: '#7c3aed' },
  { id: 'databases', name: 'Databases', blurb: 'SQL, normalization, transactions and indexing.', color: '#c2410c' },
  { id: 'networking', name: 'Networking', blurb: 'Signals, protocols and the Internet stack.', color: '#059669' },
  { id: 'software', name: 'Software Engineering', blurb: 'Process, design patterns, web and mobile.', color: '#db2777' },
  { id: 'theory', name: 'Theory of Computing', blurb: 'Automata, languages and compilers.', color: '#4f46e5' },
  { id: 'math', name: 'Math for CS', blurb: 'Discrete math, linear algebra, probability, numerics.', color: '#ca8a04' },
  { id: 'ai', name: 'AI & Data', blurb: 'AI, machine learning, vision, graphics, simulation.', color: '#16a34a' },
  { id: 'security', name: 'Security', blurb: 'Information security and cryptography.', color: '#dc2626' },
  { id: 'electives', name: 'Electives', blurb: 'Popular electives for jobs and higher study.', color: '#64748b' },
];

export interface CatalogCourse {
  slug: string;
  title: string;
  /** Course codes from the CU CSE syllabus this module covers. */
  codes: string[];
  /** Semester the course was taught in (1-8). */
  semester: number;
  track: TrackId;
  /** 1 (rarely asked) .. 5 (asked in almost every interview / exam). */
  interviewWeight: 1 | 2 | 3 | 4 | 5;
}

export const CATALOG: CatalogCourse[] = [
  // Programming foundations
  { slug: 'intro-to-cs', title: 'Introduction to Computer Science', codes: ['CSE 111'], semester: 1, track: 'programming', interviewWeight: 2 },
  { slug: 'structured-programming', title: 'Structured Programming in C', codes: ['CSE 113', 'CSE 114'], semester: 1, track: 'programming', interviewWeight: 4 },
  { slug: 'oop', title: 'Object-Oriented Programming', codes: ['CSE 311', 'CSE 312'], semester: 3, track: 'programming', interviewWeight: 5 },

  // DSA
  { slug: 'data-structures', title: 'Data Structures', codes: ['CSE 211', 'CSE 212'], semester: 2, track: 'dsa', interviewWeight: 5 },
  { slug: 'algorithms', title: 'Design & Analysis of Algorithms', codes: ['CSE 411', 'CSE 412'], semester: 4, track: 'dsa', interviewWeight: 5 },
  { slug: 'graph-theory', title: 'Graph Theory', codes: ['CSE 817 (Option III)'], semester: 8, track: 'dsa', interviewWeight: 3 },

  // Math
  { slug: 'discrete-math', title: 'Discrete Mathematics', codes: ['MAT 233'], semester: 2, track: 'math', interviewWeight: 4 },
  { slug: 'linear-algebra', title: 'Linear Algebra & Matrices', codes: ['MAT 231', 'MAT 331'], semester: 2, track: 'math', interviewWeight: 3 },
  { slug: 'probability-statistics', title: 'Probability & Statistics', codes: ['STA 151', 'STA 351'], semester: 1, track: 'math', interviewWeight: 3 },
  { slug: 'numerical-methods', title: 'Numerical Methods', codes: ['MAT 431', 'MAT 432'], semester: 4, track: 'math', interviewWeight: 2 },

  // Systems
  { slug: 'digital-logic', title: 'Digital Logic Design', codes: ['EEE 321', 'EEE 322'], semester: 3, track: 'systems', interviewWeight: 3 },
  { slug: 'computer-architecture', title: 'Computer Architecture', codes: ['CSE 517'], semester: 5, track: 'systems', interviewWeight: 4 },
  { slug: 'microprocessors', title: 'Microprocessors & Assembly', codes: ['CSE 415', 'CSE 416'], semester: 4, track: 'systems', interviewWeight: 2 },
  { slug: 'operating-systems', title: 'Operating Systems', codes: ['CSE 511', 'CSE 512'], semester: 5, track: 'systems', interviewWeight: 5 },

  // Databases
  { slug: 'database-systems', title: 'Database Systems', codes: ['CSE 413', 'CSE 414'], semester: 4, track: 'databases', interviewWeight: 5 },

  // Networking
  { slug: 'data-communication', title: 'Data Communication', codes: ['CSE 513', 'CSE 514'], semester: 5, track: 'networking', interviewWeight: 3 },
  { slug: 'computer-networks', title: 'Computer Networks', codes: ['CSE 613', 'CSE 614'], semester: 6, track: 'networking', interviewWeight: 5 },

  // Software engineering
  { slug: 'software-engineering', title: 'Software Engineering & Design Patterns', codes: ['CSE 515', 'CSE 516'], semester: 5, track: 'software', interviewWeight: 4 },
  { slug: 'web-engineering', title: 'Web Engineering', codes: ['CSE 615', 'CSE 616'], semester: 6, track: 'software', interviewWeight: 4 },
  { slug: 'mobile-apps', title: 'Mobile App Development', codes: ['CSE 618'], semester: 6, track: 'software', interviewWeight: 2 },

  // Theory
  { slug: 'theory-of-computation', title: 'Theory of Computation', codes: ['CSE 611'], semester: 6, track: 'theory', interviewWeight: 3 },
  { slug: 'compilers', title: 'Compilers', codes: ['CSE 711', 'CSE 712'], semester: 7, track: 'theory', interviewWeight: 3 },

  // AI & data
  { slug: 'artificial-intelligence', title: 'Artificial Intelligence', codes: ['CSE 713', 'CSE 714'], semester: 7, track: 'ai', interviewWeight: 4 },
  { slug: 'machine-learning', title: 'Machine Learning', codes: ['CSE 815', 'CSE 816'], semester: 8, track: 'ai', interviewWeight: 4 },
  { slug: 'digital-image-processing', title: 'Digital Image Processing', codes: ['CSE 811', 'CSE 812'], semester: 8, track: 'ai', interviewWeight: 3 },
  { slug: 'computer-graphics', title: 'Computer Graphics', codes: ['CSE 715', 'CSE 716'], semester: 7, track: 'ai', interviewWeight: 2 },
  { slug: 'modeling-simulation', title: 'Modeling & Simulation', codes: ['CSE 813', 'CSE 814'], semester: 8, track: 'ai', interviewWeight: 2 },

  // Security
  { slug: 'information-security', title: 'Information Security', codes: ['CSE 717'], semester: 7, track: 'security', interviewWeight: 4 },
  { slug: 'cryptography', title: 'Cryptography & Network Security', codes: ['CSE 719 (Option II)'], semester: 7, track: 'security', interviewWeight: 3 },

  // Electives
  { slug: 'distributed-cloud', title: 'Distributed & Cloud Computing', codes: ['CSE 719 (Option II)'], semester: 7, track: 'electives', interviewWeight: 4 },
  { slug: 'nlp', title: 'Natural Language Processing', codes: ['CSE 719 (Option II)'], semester: 7, track: 'electives', interviewWeight: 3 },
  { slug: 'computer-vision', title: 'Computer Vision', codes: ['CSE 719 (Option II)'], semester: 7, track: 'electives', interviewWeight: 3 },
];

export const trackById = (id: TrackId) => TRACKS.find((t) => t.id === id)!;

export function catalogEntry(slug: string): CatalogCourse {
  const c = CATALOG.find((x) => x.slug === slug);
  if (!c) throw new Error(`Course "${slug}" has content but no entry in src/data/catalog.ts`);
  return c;
}

export const SEMESTER_NAMES = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
