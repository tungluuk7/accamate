'use client';

import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { useCallback } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import LoadError from '@/components/ui/LoadError';
import { useResource } from '@/hooks/useResource';
import { loadSubject } from '@/features/subjects/queries';
import { SubjectHeader } from '@/features/subjects/SubjectHeader';
import { SubjectTabs } from '@/features/subjects/SubjectTabs';
import { Review, SubjectSidebar } from '@/features/subjects/SubjectSidebar';

export default function SubjectDetailPage() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const view = useSearchParams().get('view');
  const result = useResource(useCallback(() => loadSubject(subjectId), [subjectId]));
  if (result.status === 'failed') return <LoadError resource="this subject" />;
  if (result.status === 'loading') return <LoadingScreen />;
  const { data } = result;
  const review = view === 'review';

  return (
    <div className="study-layout">
      <div className="min-w-0 space-y-6">
        <SubjectHeader subjectId={subjectId} initialDate={data.examDate} />
        {review && <Review subjectId={subjectId} summary={data.summary} />}
        <SubjectTabs subjectId={subjectId} data={data} view={view} />
      </div>
      <SubjectSidebar subjectId={subjectId} summary={data.summary} review={review} />
    </div>
  );
}
