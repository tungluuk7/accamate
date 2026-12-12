import { useState } from 'react';
import { getSupabase } from '@/lib/supabase/client';
import { saveProgress, type ProgressChange } from './progress';
import type { QuizQuestionData } from './queries';

export function useQuestionProgress(userId: string, question: QuizQuestionData) {
  // QuizSession remounts the question by ID so edits stay local to this question.
  const initial = question.user_progress[0];
  const note = initial?.personal_note ?? '';
  const [isFlagged, setIsFlagged] = useState(initial?.is_flagged ?? false);
  const [isNoteOpen, setIsNoteOpen] = useState(Boolean(note));
  const [noteText, setNoteText] = useState(note);
  const [savedNote, setSavedNote] = useState(note);
  const [saving, setSaving] = useState<ProgressChange['kind'] | null>(null);
  const [failed, setFailed] = useState<ProgressChange | null>(null);
  const isSavingNote = saving === 'note';

  async function persist(change: ProgressChange) {
    setSaving(change.kind);
    setFailed(null);
    try {
      await saveProgress(getSupabase(), userId, question.id, change);
      if (change.kind === 'flag') setIsFlagged(change.flagged);
      if (change.kind === 'note') setSavedNote(change.text);
    } catch (error) {
      console.error('Failed to save progress', error);
      setFailed(change);
    } finally {
      setSaving(null);
    }
  }

  return {
    saving, failed, persist,
    hasUnsavedChanges: failed !== null || noteText !== savedNote,
    isFlagged, isNoteOpen, setIsNoteOpen, noteText, setNoteText, isSavingNote,
  };
}
