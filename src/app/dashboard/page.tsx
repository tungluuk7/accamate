'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Check, ChevronRight, Flag, Layers, RotateCcw, Sparkles } from 'lucide-react';
import { Mate } from '@/components/layout/Brand';
import { subjectLink } from '@/components/layout/StudyShell';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { ProgressBar } from '@/components/ui/ProgressBar';
import LoadError from '@/components/ui/LoadError';
import { useResource } from '@/hooks/useResource';
import { loadDashboard } from '@/features/dashboard/queries';
import { Stats } from '@/features/progress/Stats';

const levels = [
  { name: 'Applied Knowledge', start: 0, end: 3, color: 'bg-sky text-info' },
  { name: 'Applied Skills', start: 3, end: 9, color: 'bg-cream text-gold' },
  { name: 'Strategic Professional', start: 9, end: 13, color: 'bg-mint text-success' },
];

const views = new Map([
  ['practice', 'Practice'],
  ['review', 'Review Center'],
  ['formulas', 'Formula Book'],
  ['personal-notes', 'Personal Notebook'],
]);

export default function DashboardPage() {
  const query = useSearchParams().get('view') ?? '';
  const view = views.has(query) ? query : '';
  const result = useResource(loadDashboard);
  if (result.status === 'failed') return <LoadError resource="your dashboard" />;
  if (result.status === 'loading') return <LoadingScreen />;
  const { subjects, summary } = result.data;
  const next = subjects.find(s => s.correct < s.total && (s.correct || s.mistakes))
    ?? subjects.find(s => s.correct < s.total) ?? subjects[0];
  const started = next.correct > 0 || next.mistakes > 0;
  const queue = subjects.filter(s => s.mistakes || s.flagged);

  return (
    <div className="study-layout">
      <div className="min-w-0 space-y-8">
        {view ? (
          <header>
            <h1>{views.get(view)}</h1>
            <p className="mt-1 text-muted-foreground">Choose an ACCA subject.</p>
          </header>
        ) : (
          <header className="flex items-center justify-between gap-1 rounded-[20px] bg-blush p-5 sm:p-7">
            <div className="min-w-0">
              <p className="eyebrow mb-2 flex items-center gap-2"><Sparkles size={18} />{started ? 'Keep learning' : 'Start learning'}</p>
              <h1 className="mb-5">{next.name}</h1>
              <Link href={subjectLink(next.id, next.total ? 'practice' : '')} className="btn btn-primary px-4">
                {started ? `Continue (${next.progressLabel})` : 'Start studying'} <ArrowRight size={20} />
              </Link>
            </div>
            <Mate className="hidden w-[35%] max-w-[14rem] min-[360px]:block" />
          </header>
        )}

        {levels.map(({ name, start, end, color }) => (
          <section key={name}>
            <h2 className="mb-4 flex items-center gap-2"><Layers size={22} className="text-muted-foreground" />{name}</h2>
            <div className="grid gap-4">
              {subjects.slice(start, end).map(subject => {
                const complete = subject.total > 0 && subject.correct === subject.total;
                return (
                  <Link key={subject.id} href={subjectLink(subject.id, view)}
                    className="card raised flex items-center gap-3 p-4 max-[359px]:flex-wrap sm:gap-5 sm:p-5">
                    <div className={`grid size-14 shrink-0 place-content-center rounded-2xl text-center font-display font-black sm:size-16 ${color}`}>
                      <span className="text-xl">{subject.id}</span>
                      <span className="text-xs">{subject.code}</span>
                    </div>
                    <div className="min-w-0 flex-1 max-[359px]:order-last max-[359px]:basis-full">
                      <h3>{subject.name}</h3>
                      {view === 'review' ? (
                        <p className="mt-1 text-sm text-muted-foreground">{subject.mistakes} mistakes · {subject.flagged} flagged</p>
                      ) : (
                        <div className="mt-2 flex items-center gap-3">
                          <ProgressBar label={subject.name} value={subject.correct} max={subject.total} />
                          <span className="shrink-0 text-sm font-bold text-muted-foreground">{subject.progressLabel}</span>
                        </div>
                      )}
                    </div>
                    {complete && <Check aria-label="Mastered" className="text-success" />}
                    <ChevronRight size={22} className="ml-auto text-muted-foreground" />
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <aside className="grid gap-6 sm:grid-cols-2 xl:grid-cols-1">
        <Stats summary={summary} />
        <section className="panel">
          <h2 className="mb-4 flex items-center gap-2"><RotateCcw className="text-brand" /> Review queue</h2>
          {!queue.length && <p className="text-muted-foreground">Mistakes and flagged questions will appear here after practice.</p>}
          <div className="grid gap-3">
            {queue.map(s => (
              <Link key={s.id} href={subjectLink(s.id, 'review')} className="btn btn-outline justify-between px-3">
                {s.id}
                <span className="flex items-center gap-2">
                  <RotateCcw size={18} className="text-destructive" />{s.mistakes}<span className="sr-only">mistakes</span>
                  <Flag size={18} className="text-gold" />{s.flagged}<span className="sr-only">flagged</span>
                  <ChevronRight size={18} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
}
