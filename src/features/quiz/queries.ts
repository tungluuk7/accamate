import { requireUser, getSupabase } from '@/lib/supabase/client';
import { readPages } from '@/lib/supabase/readPages';

export async function loadQuiz(subjectId: string, topicId: string, resume: boolean) {
  const { id: userId } = await requireUser();
  const review = topicId === 'mistakes' || topicId === 'flagged';

  const questions = await readPages((from, to) => {
    const query = getSupabase().from('questions')
      .select(`
        id, content, question_type, correct_option, explanation,
        option_a, option_b, option_c, option_d, option_e, option_f,
        user_progress(is_correct, is_flagged, personal_note)
      `, { count: 'exact' })
      .eq('subject_id', subjectId)
      .eq('user_progress.user_id', userId)
      .order('order_index').order('id')
      .range(from, to);

    // Keep unanswered questions in chapter mode. Review requires a matching progress row.
    if (review) {
      query.not('user_progress', 'is', null);
      if (topicId === 'mistakes') query.eq('user_progress.is_correct', false);
      else query.eq('user_progress.is_flagged', true);
    } else {
      query.eq('chapter_id', topicId);
    }
    return query.throwOnError();
  }, 100);

  if (!resume || review) return { userId, questions };
  return { userId, questions: questions.filter(q => !q.user_progress[0]?.is_correct) };
}

export type QuizQuestionData = Awaited<ReturnType<typeof loadQuiz>>['questions'][number];
