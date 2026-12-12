"use client";

import { Button } from '@/components/ui/Button';
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { BookHeart, Pin, Calendar, Edit3 } from 'lucide-react';
import LoadError from '@/components/ui/LoadError';
import { useResource } from '@/hooks/useResource';
import { loadPersonalNotes } from '@/features/notes/queries';

export default function PersonalNotesPage() {
  const router = useRouter();
  const params = useParams();
  const subjectId = params.subjectId as string;

  const result = useResource(useCallback(() => loadPersonalNotes(subjectId), [subjectId]));
  if (result.status === 'failed') return <LoadError resource="your personal notes" />;
  if (result.status === 'loading') return <LoadingScreen />;
  const notesData = result.data;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader eyebrow={subjectId} title="Personal Notebook" icon={<BookHeart />}
        description="Your saved tips and the questions they go with." />
      {!notesData.length && (
        <EmptyState title="No personal notes yet" description="Use Personal Note during practice to save a tip here." icon={<Edit3 />}>
          <Button onClick={() => router.push(`/dashboard/${subjectId}`)}>Back to subject</Button>
        </EmptyState>
      )}
      {notesData.map(item => (
        <article key={item.question.id} className="card">
          <div className="rounded-t-[18px] bg-cream p-5 sm:p-6">
            <h2 className="mb-2 flex items-center gap-2 text-lg text-gold"><Pin size={20} /> Personal note</h2>
            <p className="whitespace-pre-wrap text-lg">{item.personal_note}</p>
            {item.last_attempted && <p className="mt-4 flex items-center gap-2 text-sm text-gold">
              <Calendar size={18} /> Last attempted {new Date(item.last_attempted).toLocaleDateString()}
            </p>}
          </div>
          <div className="p-5 sm:p-6">
            <h3 className="eyebrow mb-3">Original question</h3>
            <div className="reading"><MarkdownRenderer>{item.question.content}</MarkdownRenderer></div>
            {item.question.explanation && (
              <div className="mt-5 rounded-2xl bg-muted p-4">
                <h3 className="mb-2 text-base">Explanation</h3>
                <div className="reading"><MarkdownRenderer>{item.question.explanation}</MarkdownRenderer></div>
              </div>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
