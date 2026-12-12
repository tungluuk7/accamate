"use client";

import { Button } from '@/components/ui/Button';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer';
import { useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { BookOpen } from 'lucide-react';
import LoadError from '@/components/ui/LoadError';
import { useResource } from '@/hooks/useResource';
import { loadChapter } from '@/features/notes/queries';

export default function ChapterNotesPage() {
  const router = useRouter();
  const params = useParams();
  const subjectId = params.subjectId as string;
  const chapterId = params.chapterId as string;

  const result = useResource(useCallback(() => loadChapter(chapterId), [chapterId]));
  if (result.status === 'failed') return <LoadError resource="this chapter" />;
  if (result.status === 'loading') return <LoadingScreen />;
  const chapter = result.data;

  if (!chapter) {
    return (
      <EmptyState title="Chapter not found" fullPage>
        <Button variant="link" onClick={() => router.back()}>Go back</Button>
      </EmptyState>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-7">
      <PageHeader eyebrow={`${subjectId} Notebook`} title={chapter.title} icon={<BookOpen />} />
      {chapter.theory_content ? (
        <article className="reading border-t-2 border-border pt-7 leading-relaxed sm:prose-lg">
          <MarkdownRenderer>{chapter.theory_content}</MarkdownRenderer>
        </article>
      ) : <EmptyState title="This chapter has no theory notes yet." />}
    </div>
  );
}
