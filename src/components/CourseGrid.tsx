import { useEffect, useState } from 'react';
import type { CourseSummary } from '../lib/types';
import { courseCompletion, useProgress } from '../lib/progress';
import { CourseCard } from './Dashboard';

export default function CourseGrid({ courses, base, showTrack }: { courses: CourseSummary[]; base: string; showTrack?: boolean }) {
  const p = useProgress();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((c) => (
        <CourseCard
          key={c.slug}
          c={c}
          href={`${base}/courses/${c.slug}`}
          pct={mounted ? courseCompletion(p, c.slug, c.sectionIds, c.cardIds) : 0}
          best={mounted ? p.quizBest[c.slug] : undefined}
          showTrack={showTrack}
        />
      ))}
    </div>
  );
}
