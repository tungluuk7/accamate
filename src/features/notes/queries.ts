import { requireUser, supabase } from '@/lib/supabase/client';
import { readPages } from '@/lib/supabase/readPages';

export async function loadChapter(chapterId: string) {
  const { data } = await supabase.from('chapters')
    .select('title, theory_content').eq('id', chapterId).maybeSingle().throwOnError();
  return data;
}

export async function loadPersonalNotes(subjectId: string) {
  const user = await requireUser();
  return readPages((from, to) => supabase.from('user_progress')
    .select('personal_note, last_attempted, question:questions!inner(id, content, explanation)', { count: 'exact' })
    .eq('user_id', user.id)
    .eq('question.subject_id', subjectId)
    .not('personal_note', 'is', null)
    .neq('personal_note', '')
    .order('last_attempted', { ascending: false, nullsFirst: false })
    .order('id')
    .range(from, to)
    .throwOnError());
}
