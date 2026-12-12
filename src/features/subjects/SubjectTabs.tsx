import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookOpen, Check, FileText, ChevronRight, ExternalLink, PlayCircle, Zap } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyState } from '@/components/ui/EmptyState';
import type { SubjectData } from './queries';

const tabs = [
  { id: '', label: 'Notebook', Icon: BookOpen },
  { id: 'resources', label: 'Resources', Icon: FileText },
  { id: 'practice', label: 'Practice', Icon: Zap },
];

export function SubjectTabs({ subjectId, data, view }: { subjectId: string; data: SubjectData; view: string | null }) {
  const router = useRouter();
  const { theoryChapters, practiceChapters, resourcesList, summary } = data;
  const base = `/dashboard/${subjectId}`;
  const active = view === 'practice' || view === 'resources' ? view : '';
  const current = practiceChapters.find(chapter => {
    const count = summary.chapters.get(chapter.id);
    return count && count.correct < count.total;
  });

  return (
    <section>
      <div role="group" aria-label="Study material" className="mb-6 grid grid-cols-3 max-[359px]:grid-cols-1 gap-2 rounded-2xl bg-muted p-1.5">
        {tabs.map(({ id, label, Icon }) => (
          <button key={id} aria-pressed={active === id}
            onClick={() => router.replace(id ? `${base}?view=${id}` : base, { scroll: false })}
            className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl border-2 px-1 py-2 font-display text-sm font-black active:translate-y-0.5 sm:flex-row sm:gap-2 sm:text-base ${active === id
              ? 'border-secondary bg-sky text-info' : 'border-transparent text-muted-foreground hover:bg-card'}`}>
            <Icon size={20} /> {label}
          </button>
        ))}
      </div>

      {active === '' && (
        <div className="grid gap-4">
          <h2>Theory Chapters</h2>
          {!theoryChapters.length && <EmptyState title="No theory chapters found." />}
          {theoryChapters.map((chapter, i) => (
            <Link key={chapter.id} href={`${base}/notes/${chapter.id}`} className="card raised flex items-center gap-4 p-5">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-sky font-display text-xl font-black text-info">{i + 1}</span>
              <h3>{chapter.title}</h3>
              <ChevronRight className="ml-auto text-muted-foreground" />
            </Link>
          ))}
        </div>
      )}

      {active === 'practice' && (
        <div className="grid gap-5">
          <h2>Practice Sections</h2>
          {!practiceChapters.length && <EmptyState title="No practice sections found." />}
          {practiceChapters.map((chapter, i) => {
            const { total, correct } = summary.chapters.get(chapter.id) ?? { total: 0, correct: 0 };
            const complete = total > 0 && correct === total;
            const next = chapter === current;
            const url = `${base}/quiz/${chapter.id}`;
            return (
              <div key={chapter.id} className={`panel raised grid gap-4 ${next ? 'border-secondary' : ''}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="eyebrow">Unit {i + 1}</span>
                  {complete ? <span className="badge bg-mint text-success"><Check size={16} /> Mastered</span> :
                    <span className={`badge ${next ? 'bg-sky text-info' : 'bg-muted text-muted-foreground'}`}>
                      {next ? 'Up next' : total ? 'Available' : 'No questions yet'}
                    </span>}
                </div>
                <h3 className="text-xl">{chapter.title}</h3>
                <ProgressBar label={chapter.title} value={correct} max={total} />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm font-bold text-muted-foreground">{correct}/{total} questions mastered</span>
                  <div className="flex flex-wrap gap-3">
                    <Button variant="outline" size="compact" onClick={() => router.push(url)}>Restart</Button>
                    <Button size="compact" disabled={complete || total === 0} onClick={() => router.push(`${url}?mode=continue`)}>
                      <PlayCircle size={18} /> {correct > 0 ? 'Continue' : 'Start'}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {active === 'resources' && (
        <div className="grid gap-4">
          <h2>Study Resources</h2>
          {!resourcesList.length && <EmptyState title="No resources found." icon={<FileText />} />}
          {resourcesList.map(resource => {
            const video = resource.resource_type === 'VIDEO';
            return (
              <article key={resource.id} className="panel grid gap-3">
                <h3 className="flex items-center gap-3">{video ? <PlayCircle className="text-info" /> : <FileText className="text-brand" />}{resource.title}</h3>
                {resource.description && <p className="text-muted-foreground">{resource.description}</p>}
                <a href={resource.url} target="_blank" rel="noopener noreferrer" className="btn btn-outline justify-self-start">
                  {video ? 'Watch Video' : 'View / Download'} <ExternalLink size={18} />
                </a>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
