import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { useState } from 'react';
import { ChevronLeft, Calendar } from 'lucide-react';
import { ACCA_SUBJECTS } from '@/lib/constants';
import { updateExamDate } from './queries';

function daysUntil(targetDate: string) {
  if (!targetDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(targetDate + 'T00:00:00').getTime() - today.getTime()) / 86_400_000);
}

export function SubjectHeader({ subjectId, initialDate }: { subjectId: string; initialDate: string }) {
  const subjectName = ACCA_SUBJECTS.find(subject => subject.id === subjectId)?.name ?? 'Unknown Subject';
  const [examDate, setExamDate] = useState(initialDate);
  const [savingDate, setSavingDate] = useState(false);
  const [failedDate, setFailedDate] = useState<string | null>(null);
  const daysRemaining = daysUntil(examDate);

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

  return (
    <header>
      <Link href="/dashboard" className="btn btn-link mb-3"><ChevronLeft size={18} /> All subjects</Link>
      <div className="rounded-[20px] bg-blush p-5 sm:p-7">
        <p className="eyebrow">{subjectId} · ACCA</p>
        <h1 className="mb-5 mt-1">{subjectName}</h1>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex min-w-0 flex-wrap items-center gap-3 font-bold">
            <span className="flex items-center gap-2"><Calendar size={20} className="text-brand" /> Exam date</span>
            <input type="date" value={examDate} disabled={savingDate}
              onChange={event => saveExamDate(event.target.value)} className="field w-auto max-w-full px-2 py-2" />
          </label>
          {daysRemaining !== null && <span className="badge bg-card">
            {daysRemaining < 0 ? 'Exam date passed' : daysRemaining === 0 ? 'Exam today' : `${daysRemaining} days until exam`}
          </span>}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">This date applies to all subjects.</p>
        {savingDate && <p role="status">Saving exam date…</p>}
        {failedDate !== null && (
          <p role="alert" className="feedback mt-3 bg-coral text-destructive">
            Couldn’t {failedDate ? `save exam date ${failedDate}` : 'clear the exam date'}.
            <Button size="compact" variant="outline" onClick={() => saveExamDate(failedDate)}>Retry</Button>
          </p>
        )}
      </div>
    </header>
  );
}
