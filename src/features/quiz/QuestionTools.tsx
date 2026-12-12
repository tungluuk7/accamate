import { Flag, Pin, Loader2, Save } from 'lucide-react';
import type { useQuestionProgress } from './useQuestionProgress';

export function QuestionTools({ progress }: { progress: ReturnType<typeof useQuestionProgress> }) {
  const { isFlagged, persist, isNoteOpen, setIsNoteOpen, noteText, setNoteText, isSavingNote } = progress;
  return (
    <div className="flex flex-col gap-4 mt-2 border-t border-border dark:border-border-dark pt-6">
      <div className="flex justify-between items-center">
        <div className="flex gap-4">
          <button onClick={() => persist({ kind: 'flag', flagged: !isFlagged })} className={`flex items-center gap-2 px-4 py-2 rounded transition-colors font-medium ${isFlagged ? 'text-acca bg-acca-light dark:bg-[#7F1D1D] dark:text-[#FCA5A5]' : 'text-text-secondary hover:bg-surface dark:hover:bg-background-dark'}`}><Flag className={`w-5 h-5 ${isFlagged ? 'fill-current' : ''}`} /><span>{isFlagged ? 'Flagged' : 'Flag Question'}</span></button>
          <button onClick={() => setIsNoteOpen(!isNoteOpen)} className={`flex items-center gap-2 px-4 py-2 rounded transition-colors font-medium ${isNoteOpen || noteText.length > 0 ? 'text-[#EAB308] bg-[#FEF9C3] dark:bg-[#713F12] dark:text-[#FDE047]' : 'text-text-secondary hover:bg-surface dark:hover:bg-background-dark'}`}><Pin className={`w-5 h-5 ${isNoteOpen || noteText.length > 0 ? 'fill-current' : ''}`} /><span>Personal Note</span></button>
        </div>

        {isNoteOpen && (
          <button
            onClick={() => persist({ kind: 'note', text: noteText })}
            disabled={isSavingNote}
            className="flex items-center gap-2 text-sm font-bold text-acca hover:bg-acca-light px-3 py-1.5 rounded transition-all disabled:opacity-50"
          >
            {isSavingNote ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isSavingNote ? 'Saving...' : 'Save Note'}
          </button>
        )}
      </div>

      {isNoteOpen && (
        <div className="animate-in fade-in slide-in-from-top-2">
          <textarea value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Write your own mnemonics or tips for this question..." className="w-full min-h-[120px] p-4 bg-background dark:bg-surface-dark border border-border dark:border-border-dark rounded-md shadow-sm focus:outline-none focus:border-acca focus:ring-1 focus:ring-acca text-text-primary dark:text-text-darkPrimary resize-y" />
        </div>
      )}
    </div>
  );
}
