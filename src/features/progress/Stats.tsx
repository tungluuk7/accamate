import { CheckCheck, Flag, RotateCcw, Trophy } from 'lucide-react';
import { ProgressRing } from '@/components/ui/ProgressBar';
import { formatProgress, type subjectProgress } from './summary';

export function Stats({ summary }: { summary: ReturnType<typeof subjectProgress> }) {
  const { correct, total, mistakesCount, flaggedCount } = summary;
  const attempted = correct + mistakesCount;
  return (
    <section className="panel">
      <h2 className="mb-5 flex items-center gap-2"><Trophy className="text-gold" /> Your progress</h2>
      <div className="flex flex-wrap items-center gap-4">
        <ProgressRing value={correct} max={total} label="questions mastered" />
        <div>
          <p className="font-display text-2xl font-black">{correct} / {total}</p>
          <p className="text-sm text-muted-foreground">Questions mastered</p>
        </div>
      </div>
      <dl className="mt-5 grid gap-3 border-t-2 border-border pt-4 font-bold">
        <div className="flex justify-between">
          <dt className="flex items-center gap-2"><CheckCheck size={20} className="text-success" /> Accuracy</dt>
          <dd>{attempted ? formatProgress(correct, attempted) : '—'}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="flex items-center gap-2"><RotateCcw size={20} className="text-destructive" /> Mistakes</dt>
          <dd>{mistakesCount}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="flex items-center gap-2"><Flag size={20} className="text-gold" /> Flagged</dt>
          <dd>{flaggedCount}</dd>
        </div>
      </dl>
    </section>
  );
}
