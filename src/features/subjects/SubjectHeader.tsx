import { Card } from '@/components/ui/Card';
import { useRef, useState } from 'react';
import { AlertCircle, Calendar, Clock } from 'lucide-react';
import { ACCA_SUBJECTS } from '@/lib/constants';
import { updateExamDate } from './queries';

function daysUntil(targetDate: string) {
  if (!targetDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((new Date(targetDate).getTime() - today.getTime()) / 86_400_000);
}

export function SubjectHeader({ subjectId, initialDate }: { subjectId: string; initialDate: string }) {
  const subjectName = ACCA_SUBJECTS.find(subject => subject.id === subjectId)?.name ?? 'Unknown Subject';
  const [examDate, setExamDate] = useState(initialDate);
  const [savingDate, setSavingDate] = useState(false);
  const [failedDate, setFailedDate] = useState<string | null>(null);
  const daysRemaining = daysUntil(examDate);
  const dateInputRef = useRef<HTMLInputElement>(null);

  const saveExamDate = async (newDate: string) => {
    setSavingDate(true);
    setFailedDate(null);
    try {
      await updateExamDate(newDate);
      setExamDate(newDate);
    } catch (error) {
      console.error('Failed to save exam date', error);
      setFailedDate(newDate);
    } finally {
      setSavingDate(false);
    }
  };

  const openDatePicker = () => {
    if (!savingDate && dateInputRef.current) {
      try { dateInputRef.current.showPicker(); }
      catch { dateInputRef.current.click(); }
    }
  };

  return (
    <>
      <Card className="p-6 flex justify-between items-center relative">
        <div>
          <h1 className="text-3xl font-bold text-acca flex items-center gap-3">{subjectId} - {subjectName}</h1>
          <p className="text-text-secondary dark:text-text-darkSecondary mt-2">Keep up the good work!</p>
        </div>
        <div className="relative group">
          <div onClick={openDatePicker} className="flex items-center gap-2 bg-surface dark:bg-background-dark px-4 py-2 rounded-full border border-border dark:border-border-dark text-text-primary dark:text-text-darkPrimary cursor-pointer hover:border-acca transition-colors">
            {daysRemaining !== null && daysRemaining >= 0 ? (
              <><Clock className="w-4 h-4 text-acca" /><span className="text-sm font-medium">{daysRemaining} days until exam</span></>
            ) : daysRemaining !== null && daysRemaining < 0 ? (
              <><AlertCircle className="w-4 h-4 text-acca" /><span className="text-sm font-medium">Exam date passed!</span></>
            ) : (
              <><Calendar className="w-4 h-4 text-acca" /><span className="text-sm font-medium">Set exam date</span></>
            )}
          </div>
          <input ref={dateInputRef} type="date" value={examDate} disabled={savingDate} onChange={event => saveExamDate(event.target.value)} className="absolute w-0 h-0 opacity-0 overflow-hidden" />
        </div>
      </Card>

      {savingDate && <p role="status">Saving exam date…</p>}
      {failedDate !== null && (
        <p role="alert" className="text-acca">
          Couldn’t {failedDate ? `save exam date ${failedDate}` : 'clear the exam date'}.{' '}
          <button className="underline" onClick={() => saveExamDate(failedDate)}>Retry</button>
        </p>
      )}
    </>
  );
}
