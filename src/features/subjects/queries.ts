import { requireUser, getSupabase } from '@/lib/supabase/client';
import { subjectProgress } from '@/features/progress/summary';
import { readPages } from '@/lib/supabase/readPages';

export async function loadSubject(subjectId: string) {
  const user = await requireUser();
  const supabase = getSupabase();
  const [{ data: settings }, chapters, resourcesList, rows] = await Promise.all([
    supabase.from('user_settings')
      .select('exam_date').eq('user_id', user.id).maybeSingle().throwOnError(),
    readPages((from, to) => supabase.from('chapters')
      .select('id, title, type', { count: 'exact' }).eq('subject_id', subjectId)
      .order('order_index').order('id').range(from, to).throwOnError()),
    readPages((from, to) => supabase.from('resources')
      .select('id, title, description, resource_type, url', { count: 'exact' })
      .eq('subject_id', subjectId).order('created_at', { ascending: false })
      .order('id').range(from, to).throwOnError()),
    readPages((from, to) => supabase
      .rpc('study_progress_summary', { p_subject_id: subjectId }, { count: 'exact' })
      .order('chapter_id').range(from, to).throwOnError()),
  ]);

  return {
    examDate: settings?.exam_date ?? '',
    theoryChapters: chapters.filter(chapter => !chapter.type || chapter.type === 'THEORY'),
    practiceChapters: chapters.filter(chapter => chapter.type === 'PRACTICE'),
    resourcesList,
    summary: subjectProgress(rows),
  };
}

export type SubjectData = Awaited<ReturnType<typeof loadSubject>>;

export async function updateExamDate(newDate: string) {
  const user = await requireUser();
  await getSupabase().from('user_settings')
    .upsert({ user_id: user.id, exam_date: newDate || null })
    .throwOnError();
}
