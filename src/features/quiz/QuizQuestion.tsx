import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { QuizQuestionData } from './queries';
import { AnswerArea } from './AnswerArea';
import { QuestionTools } from './QuestionTools';
import { useQuestionProgress } from './useQuestionProgress';

export function QuizQuestion({ question, userId, currentIndex, total, onExit, onNext }: {
  question: QuizQuestionData;
  userId: string;
  currentIndex: number;
  total: number;
  onExit: () => void;
  onNext: () => void;
}) {
  const [result, setResult] = useState<boolean | null>(null);
  const progress = useQuestionProgress(userId, question);
  const { saving, failed, persist, hasUnsavedChanges } = progress;
  const [pendingNavigation, setPendingNavigation] = useState<(() => void) | null>(null);

  function leaveQuestion(navigate: () => void) {
    if (hasUnsavedChanges) setPendingNavigation(() => navigate);
    else navigate();
  }

  function recordAnswer(correct: boolean) {
    setResult(correct);
    void persist({ kind: 'answer', correct, attemptedAt: new Date().toISOString() });
  }

  const qType = question.question_type || 'SINGLE';
  const isCorrect = result === true;
  return (
    <div className="min-h-screen flex flex-col bg-surface dark:bg-background-dark transition-colors duration-300">
      {pendingNavigation && (
        <ConfirmDialog
          title="Leave without saving?"
          description="Your unsaved changes to this question will be lost."
          confirmLabel="Leave question"
          onCancel={() => setPendingNavigation(null)}
          onConfirm={() => {
            setPendingNavigation(null);
            pendingNavigation();
          }}
        />
      )}
      <div className="bg-background dark:bg-surface-dark border-b border-border dark:border-border-dark px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <button disabled={saving !== null} onClick={() => leaveQuestion(onExit)} className="flex items-center gap-2 text-text-secondary hover:text-acca transition-colors font-medium"><ArrowLeft className="w-5 h-5" /><span>Exit Quiz</span></button>
        <div className="font-bold text-text-primary dark:text-text-darkPrimary">Question {currentIndex + 1} of {total}</div>
      </div>

      <div className="flex-1 flex justify-center py-8 px-4">
        <div className="w-full max-w-3xl">
          {failed && (
            <div role="alert" className="fixed inset-x-0 bottom-0 z-20 bg-background p-4 text-center text-acca shadow-lg dark:bg-surface-dark">
              Couldn’t save your {failed.kind}.{' '}
              <button className="underline" onClick={() => persist(failed)}>Retry</button>
            </div>
          )}
          <fieldset disabled={saving !== null || failed !== null} className="flex min-w-0 flex-col gap-6">
            <Card className="p-8">
              <div className="text-xs font-bold text-acca mb-3 uppercase tracking-wider">{qType.replace('_', ' ')}</div>
              <div className="prose dark:prose-invert max-w-none text-xl leading-relaxed font-medium text-text-primary dark:text-text-darkPrimary">
                <MarkdownRenderer>{question.content}</MarkdownRenderer>
              </div>
            </Card>

            <AnswerArea
              question={question}
              result={result}
              onAnswer={recordAnswer}
              onSkip={() => leaveQuestion(onNext)}
              isLast={currentIndex === total - 1}
            />
            <QuestionTools progress={progress} />

            {result !== null && (
              <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-2 mt-4 pb-12">
                <div className={`p-6 rounded-md border-l-4 ${isCorrect ? 'bg-[#F0FDF4] border-[#16A34A] dark:bg-[#14532D]' : 'bg-acca-light border-acca dark:bg-[#7F1D1D]'}`}><h3 className={`font-bold mb-2 ${isCorrect ? 'text-[#166534] dark:text-[#4ADE80]' : 'text-acca dark:text-[#FCA5A5]'}`}>{isCorrect ? 'Correct!' : 'Incorrect'}</h3><div className="prose dark:prose-invert max-w-none leading-relaxed text-text-primary dark:text-text-darkPrimary">
                    <MarkdownRenderer>{question.explanation}</MarkdownRenderer>
                  </div></div>
                <Button size="large" onClick={() => leaveQuestion(onNext)} className="w-full text-lg shadow-sm">
                  {currentIndex === total - 1
                    ? <><CheckCircle2 className="w-6 h-6" /> Complete Quiz</>
                    : <>Next Question <ArrowRight className="w-6 h-6" /></>}
                </Button>
              </div>
            )}
          </fieldset>
        </div>
      </div>
    </div>
  );
}
