import { requireUser, supabase } from '@/lib/supabase/client';
import { dashboardProgress } from '@/features/progress/summary';
import { readPages } from '@/lib/supabase/readPages';

export async function loadDashboard() {
  await requireUser();
  const rows = await readPages((from, to) => supabase
    .rpc('study_progress_summary', {}, { count: 'exact' })
    .order('subject_id').range(from, to).throwOnError());
  return dashboardProgress(rows);
}
