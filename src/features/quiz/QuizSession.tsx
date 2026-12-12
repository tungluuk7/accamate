"use client";

import { Button } from '@/components/ui/Button';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { EmptyState } from '@/components/ui/EmptyState';
import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import LoadError from '@/components/ui/LoadError';
import { useResource } from '@/hooks/useResource';
import { loadQuiz } from './queries';
import { QuizQuestion } from './QuizQuestion';

export function QuizSession({ subjectId, topicId, resume }: {
  subjectId: string;
  topicId: string;
  resume: boolean;
}) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const load = useCallback(() => loadQuiz(subjectId, topicId, resume), [subjectId, topicId, resume]);
  const result = useResource(load);

  if (result.status === 'loading') return <LoadingScreen />;
  if (result.status === 'failed') return <LoadError resource="your quiz" />;
  const { userId, questions } = result.data;
  if (questions.length === 0) {
    return (
      <EmptyState title="No questions found" fullPage>
        <Button variant="link" onClick={() => router.back()}>Go back</Button>
      </EmptyState>
    );
  }

  const question = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;
  const exit = () => router.push(`/dashboard/${subjectId}`);
  return (
    <QuizQuestion
      key={question.id}
      question={question}
      userId={userId}
      currentIndex={currentIndex}
      total={questions.length}
      onExit={exit}
      score={score}
      onNext={correct => {
        if (isLast) return exit();
        if (correct) setScore(value => value + 1);
        setCurrentIndex(currentIndex + 1);
      }}
    />
  );
}
