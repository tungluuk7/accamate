import { Flag, Pin, Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { useQuestionProgress } from './useQuestionProgress';

export function QuestionTools({ progress }: { progress: ReturnType<typeof useQuestionProgress> }) {
  const { isFlagged, persist, isNoteOpen, setIsNoteOpen, noteText, setNoteText, isSavingNote } = progress;
  return (
    <div className="grid gap-3 border-t-2 border-border pt-3">
      <div className="flex flex-wrap gap-2">
        <button aria-pressed={isFlagged} onClick={() => persist({ kind: 'flag', flagged: !isFlagged })}
          className={`tool text-sm ${isFlagged ? 'bg-cream text-gold' : ''}`}>
          <Flag size={18} className={isFlagged ? 'fill-current' : ''} />{isFlagged ? 'Flagged' : 'Flag Question'}
        </button>
        <button aria-expanded={isNoteOpen} onClick={() => setIsNoteOpen(!isNoteOpen)}
          className={`tool text-sm ${isNoteOpen || noteText ? 'bg-cream text-gold' : ''}`}>
          <Pin size={18} /> Personal Note
        </button>
      </div>
      {isNoteOpen && (
        <div className="grid gap-3 rounded-2xl bg-cream p-4">
          <label className="font-bold text-gold">
            Note for this question
            <textarea value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="Write a reminder or tip…"
              className="field mt-2 block min-h-28 resize-y font-medium" />
          </label>
          <Button size="compact" variant="outline" className="justify-self-end"
            onClick={() => persist({ kind: 'note', text: noteText })} disabled={isSavingNote}>
            <Save size={18} /> {isSavingNote ? 'Saving…' : 'Save Note'}
          </Button>
        </div>
      )}
    </div>
  );
}
