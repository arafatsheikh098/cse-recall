import { useState } from 'react';
import type { QuizItem } from '../lib/types';
import { useProgress } from '../lib/progress';
import Quiz, { shuffle } from './Quiz';

/** Start screen + practice-mode quiz for one course. */
export default function CourseQuiz({ course, questions }: { course: string; questions: QuizItem[] }) {
  const p = useProgress();
  const [run, setRun] = useState<QuizItem[] | null>(null);
  const best = p.quizBest[course];
  const missed = questions.filter((q) => p.quiz[`${course}/${q.id}`] && !p.quiz[`${course}/${q.id}`].last);

  if (run) return <Quiz key={run.map((q) => q.id).join()} questions={run} mode="practice" course={course} onExit={() => setRun(null)} />;

  return (
    <div className="card p-6">
      <h2 className="text-lg font-semibold">Practice quiz</h2>
      <p className="mt-1 text-sm text-slate-500">
        {questions.length} questions. You get feedback and an explanation after each answer. Keys: A–D to answer, Enter for next.
      </p>
      {best !== undefined && <p className="mt-2 text-sm">Best score: <strong>{best}%</strong></p>}
      <div className="mt-5 flex flex-wrap gap-2">
        <button className="btn-primary" onClick={() => setRun(shuffle(questions))}>All {questions.length} questions</button>
        <button className="btn-ghost" onClick={() => setRun(shuffle(questions).slice(0, 10))}>Quick 10</button>
        <button className="btn-ghost" disabled={missed.length === 0} onClick={() => setRun(shuffle(missed))}>
          Retry missed ({missed.length})
        </button>
      </div>
    </div>
  );
}
