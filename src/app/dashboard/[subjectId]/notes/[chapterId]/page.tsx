"use client";

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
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
    <div className="min-h-screen bg-surface dark:bg-background-dark p-4 md:p-8 transition-colors">
      <div className="max-w-4xl mx-auto space-y-6">

        <Card className="p-6 sticky top-4 z-10">
          <PageHeader
            eyebrow={`${subjectId} Notebook`}
            title={chapter.title}
            icon={<BookOpen className="text-acca w-6 h-6" />}
          />
        </Card>

        {/* Khung chứa Lý thuyết (như trang giấy trắng) */}
        <Card className="p-8 md:p-12">

          {/* NẾU KHÔNG CÓ NỘI DUNG */}
          {!chapter.theory_content ? (
            <div className="text-center py-20 text-text-secondary italic">
              This chapter has no theory notes yet.
            </div>
          ) : (
            /* SỨC MẠNH CỦA TAILWIND TYPOGRAPHY NẰM Ở CLASS "prose" */
            <div className="prose prose-lg dark:prose-invert prose-headings:text-acca prose-a:text-blue-600 max-w-none">
              <MarkdownRenderer>{chapter.theory_content}</MarkdownRenderer>
            </div>
          )}

        </Card>
      </div>
    </div>
  );
}
