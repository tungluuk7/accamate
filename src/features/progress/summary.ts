import type { Database } from '@/lib/supabase/database.types';

type Summary = Database['public']['Functions']['study_progress_summary']['Returns'][number];
// The aggregate includes questions that have no chapter.
type SummaryRow = Omit<Summary, 'chapter_id'> & { chapter_id: string | null };

function percentage(correct: number, total: number) {
  return total ? Math.round(correct * 100 / total) : 0;
}

// Keep the first and last attempts visible even on very large papers.
export function formatProgress(correct: number, total: number) {
  const rounded = percentage(correct, total);
  if (correct > 0 && correct < total) {
    if (rounded === 0) return '<1%';
    if (rounded === 100) return '>99%';
  }
  return `${rounded}%`;
}

export function dashboardProgress(rows: SummaryRow[]) {
  const progress: Record<string, number> = {};
  for (const row of rows) progress[row.subject_id] = percentage(row.correct, row.total);
  return progress;
}

export function subjectProgress(rows: SummaryRow[]) {
  const chapters = new Map<string, { total: number; correct: number }>();
  let total = 0;
  let correct = 0;
  let mistakesCount = 0;
  let flaggedCount = 0;

  for (const row of rows) {
    total += row.total;
    correct += row.correct;
    mistakesCount += row.mistakes;
    flaggedCount += row.flagged;
    if (row.chapter_id) chapters.set(row.chapter_id, { total: row.total, correct: row.correct });
  }
  return { total, correct, progress: percentage(correct, total), mistakesCount, flaggedCount, chapters };
}
