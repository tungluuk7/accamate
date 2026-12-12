import { QuizSession } from '@/features/quiz/QuizSession';

export default async function QuizPage({ params, searchParams }: {
  params: Promise<{ subjectId: string; topicId: string }>;
  searchParams: Promise<{ mode?: string | string[] }>;
}) {
  const { subjectId, topicId } = await params;
  const { mode } = await searchParams;
  const resume = (Array.isArray(mode) ? mode[0] : mode) === 'continue';

  return (
    <QuizSession
      key={JSON.stringify([subjectId, topicId, resume])}
      subjectId={subjectId}
      topicId={topicId}
      resume={resume}
    />
  );
}
