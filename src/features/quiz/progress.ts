import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, Tables } from '@/lib/supabase/database.types';

export type ProgressChange =
  | { kind: 'answer'; correct: boolean; attemptedAt: string }
  | { kind: 'flag'; flagged: boolean }
  | { kind: 'note'; text: string };

// Only include columns owned by this action in the conflict update.
function changedFields(change: ProgressChange) {
  switch (change.kind) {
    case 'answer':
      return { is_correct: change.correct, last_attempted: change.attemptedAt };
    case 'flag':
      return { is_flagged: change.flagged };
    case 'note':
      return { personal_note: change.text };
  }
}

export async function saveProgress(
  client: SupabaseClient<Database>,
  userId: string,
  questionId: Tables<'questions'>['id'],
  change: ProgressChange,
) {
  const { error } = await client.from('user_progress').upsert(
    { user_id: userId, question_id: questionId, ...changedFields(change) },
    { onConflict: 'user_id,question_id' },
  );
  if (error) throw error;
}
