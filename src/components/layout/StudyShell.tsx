'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { BookOpen, Calculator, House, RotateCcw, Zap } from 'lucide-react';
import { useParams, usePathname, useSearchParams } from 'next/navigation';
import { Brand } from './Brand';
import { GlobalTools } from './GlobalTools';

const destinations = [
  { name: 'Learn', Icon: House, view: '' },
  { name: 'Practice', Icon: Zap, view: 'practice' },
  { name: 'Review', Icon: RotateCcw, view: 'review' },
  { name: 'Formulas', Icon: Calculator, view: 'formulas' },
  { name: 'My notes', Icon: BookOpen, view: 'personal-notes' },
];

export function subjectLink(id: string, view: string) {
  const base = `/dashboard/${id}`;
  if (view === 'formulas' || view === 'personal-notes') return `${base}/${view}`;
  return view ? `${base}?view=${view}` : base;
}

export function StudyShell({ children }: { children: ReactNode }) {
  const { subjectId, topicId } = useParams<{ subjectId?: string; topicId?: string }>();
  const pathname = usePathname();
  const query = useSearchParams().get('view');
  if (topicId) return <main id="main">{children}</main>;

  const view = destinations.find(item => item.view && pathname.endsWith('/' + item.view))?.view ?? query;
  const active = destinations.find(item => item.view === view)?.view ?? '';
  return (
    <>
      <header className="sticky top-0 z-20 flex items-center justify-between border-b-2 border-border bg-background px-[min(4vw,1rem)] py-2 pt-[max(.5rem,env(safe-area-inset-top))] lg:hidden">
        <Brand href="/dashboard" />
        <GlobalTools />
      </header>
      <div className="fixed inset-x-0 bottom-0 z-20 flex flex-col border-t-2 border-border bg-background px-[4px] pb-[env(safe-area-inset-bottom)] lg:inset-y-0 lg:right-auto lg:w-56 lg:overflow-auto lg:border-r-2 lg:border-t-0 lg:px-4 lg:py-7 xl:w-64 xl:px-6">
        <div className="mb-10 hidden lg:block"><Brand href="/dashboard" /></div>
        <nav aria-label="Study" className="grid grid-cols-5 gap-[min(1vw,4px)] py-2 lg:grid-cols-1 lg:gap-3">
          {destinations.map(({ name, Icon, view }) => {
            const selected = active === view;
            const href = !view ? '/dashboard' : subjectId ? subjectLink(subjectId, view) : `/dashboard?view=${view}`;
            return (
              <Link key={name} href={href} aria-current={selected ? 'page' : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl border-2 py-1 text-center font-display text-[clamp(12px,3.25vw,.75rem)] font-extrabold leading-tight active:translate-y-0.5 lg:flex-row lg:justify-start lg:gap-4 lg:px-4 lg:text-lg ${selected
                  ? 'border-brand bg-blush text-brand'
                  : 'border-transparent text-muted-foreground hover:bg-muted hover:text-foreground'}`}>
                <Icon strokeWidth={2.5} />{name}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto hidden border-t-2 border-border pt-4 lg:block">
          <p className="px-2 text-sm font-bold text-muted-foreground">Music &amp; theme</p>
          <GlobalTools />
        </div>
      </div>
      <main id="main" className="pb-[calc(6rem+env(safe-area-inset-bottom))] lg:ml-56 lg:pb-12 xl:ml-64">
        <div className="mx-auto max-w-[1220px] px-4 pt-6 sm:px-8 lg:pt-9 xl:px-10">{children}</div>
      </main>
    </>
  );
}
