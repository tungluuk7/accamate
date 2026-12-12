import { getSupabase } from '@/lib/supabase/client';
import { readPages } from '@/lib/supabase/readPages';

export function loadFormulas(subjectId: string) {
  return readPages((from, to) => getSupabase().from('formulas')
    .select('id, title, formula_content, explanation', { count: 'exact' })
    .eq('subject_id', subjectId)
    .order('title').order('id').range(from, to).throwOnError());
}
