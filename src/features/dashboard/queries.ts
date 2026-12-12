import { requireUser, getSupabase } from '@/lib/supabase/client';
import { formatProgress, subjectProgress } from '@/features/progress/summary';
import { readPages } from '@/lib/supabase/readPages';
import { ACCA_SUBJECTS } from '@/lib/constants';

export async function loadDashboard() {
  await requireUser();
  const rows = await readPages((from, to) => getSupabase()
    .rpc('study_progress_summary', {}, { count: 'exact' })
    .order('subject_id').range(from, to).throwOnError());
  const subjects = ACCA_SUBJECTS.map(subject => {
    const row = rows.find(row => row.subject_id === subject.id);
    return {
      ...subject,
      progressLabel: formatProgress(row?.correct ?? 0, row?.total ?? 0),
      correct: row?.correct ?? 0,
      total: row?.total ?? 0,
      mistakes: row?.mistakes ?? 0,
      flagged: row?.flagged ?? 0,
    };
  });
  const summary = subjectProgress(rows.filter(row => subjects.some(s => s.id === row.subject_id)));
  return { subjects, summary };
}
