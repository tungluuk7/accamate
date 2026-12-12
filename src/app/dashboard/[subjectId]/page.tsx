"use client";

import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { useCallback } from 'react';
import { useParams } from 'next/navigation';
import LoadError from '@/components/ui/LoadError';
import { useResource } from '@/hooks/useResource';
import { loadSubject } from '@/features/subjects/queries';
import { SubjectHeader } from '@/features/subjects/SubjectHeader';
import { SubjectTabs } from '@/features/subjects/SubjectTabs';
import { SubjectSidebar } from '@/features/subjects/SubjectSidebar';

export default function SubjectDetailPage() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const result = useResource(useCallback(() => loadSubject(subjectId), [subjectId]));
  if (result.status === 'failed') return <LoadError resource="this subject" />;
  if (result.status === 'loading') {
    return <LoadingScreen />;
  }
  const { data } = result;

  return (
    <div className="min-h-screen bg-surface dark:bg-background-dark p-8 transition-colors duration-300">
      <div className="max-w-6xl mx-auto space-y-6">
        <SubjectHeader subjectId={subjectId} initialDate={data.examDate} />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <SubjectTabs subjectId={subjectId} data={data} />
          <SubjectSidebar subjectId={subjectId} summary={data.summary} />
        </div>
      </div>
    </div>
  );
}
