import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Calculator, RotateCcw, Flag, BookHeart, ChevronRight } from 'lucide-react';
import { Stats } from '@/features/progress/Stats';
import { Button } from '@/components/ui/Button';
import type { SubjectData } from './queries';

type Props = { subjectId: string; summary: SubjectData['summary'] };

export function Review({ subjectId, summary }: Props) {
  const router = useRouter();
  const { mistakesCount, flaggedCount } = summary;
  return (
    <section className="panel grid gap-4">
      <h2>Review Center</h2>
      <Button variant="outline" className="justify-between px-3" disabled={!mistakesCount}
        onClick={() => router.push(`/dashboard/${subjectId}/quiz/mistakes`)}>
        <RotateCcw size={20} className="text-destructive" /> Redo Mistakes
        <span className="ml-auto">{mistakesCount}</span>
      </Button>
      <Button variant="outline" className="justify-between px-3" disabled={!flaggedCount}
        onClick={() => router.push(`/dashboard/${subjectId}/quiz/flagged`)}>
        <Flag size={20} className="text-gold" /> Review Flagged
        <span className="ml-auto">{flaggedCount}</span>
      </Button>
      {!mistakesCount && !flaggedCount && <p className="text-sm text-muted-foreground">No mistakes or flags to review yet.</p>}
    </section>
  );
}

export function SubjectSidebar({ subjectId, summary, review }: Props & { review: boolean }) {
  return (
    <aside className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
      <Stats summary={summary} />
      {!review && <Review subjectId={subjectId} summary={summary} />}
      <div className="grid content-start gap-4">
        <Link href={`/dashboard/${subjectId}/formulas`} className="card raised flex items-center gap-3 p-5 font-display font-black">
          <Calculator className="text-info" /> Formula Book <ChevronRight size={18} className="ml-auto" />
        </Link>
        <Link href={`/dashboard/${subjectId}/personal-notes`} className="card raised flex items-center gap-3 p-5 font-display font-black">
          <BookHeart className="text-gold" /> Personal Notebook <ChevronRight size={18} className="ml-auto" />
        </Link>
      </div>
    </aside>
  );
}
