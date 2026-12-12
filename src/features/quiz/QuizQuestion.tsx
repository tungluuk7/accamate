import { useEffect, useEffectEvent, useState } from 'react';
import { ArrowRight, CheckCircle2, CircleX, Trophy, X } from 'lucide-react';
import { GlobalTools } from '@/components/layout/GlobalTools';
import { Button } from '@/components/ui/Button';
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ProgressBar } from '@/components/ui/ProgressBar';
import type { QuizQuestionData } from './queries';
import { AnswerArea, useAnswers } from './AnswerArea';
import { QuestionTools } from './QuestionTools';
import { useQuestionProgress } from './useQuestionProgress';

export function QuizQuestion({ question, userId, currentIndex, total, score, onExit, onNext }: {
  question: QuizQuestionData;
  userId: string;
  currentIndex: number;
  total: number;
  score: number;
  onExit: () => void;
  onNext: (correct: boolean) => void;
}) {
  const [result, setResult] = useState<boolean | null>(null);
  const progress = useQuestionProgress(userId, question);
  const { saving, failed, persist, hasUnsavedChanges } = progress;
  const [pendingNavigation, setPendingNavigation] = useState<(() => void) | null>(null);
  const answers = useAnswers(question, recordAnswer);
  const busy = saving !== null || failed !== null;
  const last = currentIndex + 1 === total;
  const answered = result !== null;
  const manual = answers.short || answers.multiple;
  const advance = () => leaveQuestion(() => onNext(result === true));

  function leaveQuestion(navigate: () => void) {
    if (hasUnsavedChanges) setPendingNavigation(() => navigate);
    else navigate();
  }

  function recordAnswer(correct: boolean) {
    setResult(correct);
    void persist({ kind: 'answer', correct, attemptedAt: new Date().toISOString() });
  }

  const shortcut = useEffectEvent((event: KeyboardEvent) => {
    if (busy || pendingNavigation || event.repeat || event.isComposing ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target;
    if (!(target instanceof HTMLElement) || target.closest('textarea, dialog, a, [contenteditable]')) return;
    if (event.key === 'Enter') {
      if (target.closest('button:not([data-answer])')) return;
      if (!answered && answers.key && !answers.canCheck) return;
      event.preventDefault();
      if (answered || !answers.key) advance();
      else answers.check();
    } else if (!answered && answers.key && !answers.short && /^[1-6]$/.test(event.key)) {
      const option = answers.options[Number(event.key) - 1];
      if (option) {
        event.preventDefault();
        answers.select(option.letter);
      }
    }
  });

  useEffect(() => {
    const handle = (event: KeyboardEvent) => shortcut(event);
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, []);

  const instruction = answers.short ? 'Short answer' : answers.multiple ? 'Select all that apply' :
    question.question_type === 'TRUE_FALSE' ? 'True or false' : 'Choose one answer';
  return (
    <div className="flex h-dvh flex-col">
      {pendingNavigation && (
        <ConfirmDialog title="Leave without saving?" description="Your unsaved changes to this question will be lost."
          confirmLabel="Leave question" onCancel={() => setPendingNavigation(null)}
          onConfirm={() => { setPendingNavigation(null); pendingNavigation(); }} />
      )}
      <header className="border-b-2 border-border pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-3 py-2 sm:gap-5">
          <button disabled={saving !== null} onClick={() => leaveQuestion(onExit)} className="tool min-h-[44px] min-w-[44px] p-1" aria-label="Exit Quiz">
            <X /><span className="hidden sm:inline">Exit Quiz</span>
          </button>
          <div className="order-last w-full py-1 sm:order-none sm:w-auto sm:flex-1">
            <ProgressBar label="Quiz progress" value={currentIndex + Number(answered)} max={total} />
          </div>
          <span className="font-display text-[min(.875rem,4vw)] font-black sm:text-base">Question {currentIndex + 1} of {total}</span>
          <GlobalTools />
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <fieldset disabled={busy} className="mx-auto grid w-full min-w-0 max-w-3xl gap-5 px-4 py-6 sm:gap-7 sm:px-8 sm:py-10">
          <legend className="sr-only">{instruction}</legend>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="badge bg-sky text-info">{instruction}</span>
            <span className="badge bg-cream text-gold">
              <Trophy size={18} />{score + Number(result)} correct<span className="sr-only sm:not-sr-only">this session</span>
            </span>
          </div>
          <div className="reading text-xl font-bold leading-relaxed sm:text-2xl" role="heading" aria-level={1}>
            <MarkdownRenderer>{question.content}</MarkdownRenderer>
          </div>
          <AnswerArea answers={answers} result={result} />
          <QuestionTools progress={progress} />
        </fieldset>
      </div>

      <footer className={`max-h-[48dvh] overflow-y-auto border-t-2 border-border pb-[env(safe-area-inset-bottom)] ${!answered
        ? 'bg-card' : result ? 'bg-mint' : 'bg-coral'}`}>
        <div className="mx-auto max-w-3xl px-4 py-4 sm:px-8 sm:py-5">
          {failed && (
            <div role="alert" className="feedback mb-3 justify-between bg-coral text-destructive">
              Couldn’t save your {failed.kind}.
              <Button size="compact" variant="outline" onClick={() => persist(failed)}>Retry</Button>
            </div>
          )}
          <div className="flex max-h-[calc(48dvh-2rem-4px-env(safe-area-inset-bottom))] flex-col gap-3 sm:max-h-[calc(48dvh-2.5rem-4px-env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div aria-live="polite" tabIndex={answered ? 0 : undefined} className="min-w-0 max-h-full overflow-y-auto rounded-lg empty:hidden">
              {answered ? (
                <>
                  <h2 className={`mb-1 flex items-center gap-2 ${result ? 'text-success' : 'text-destructive'}`}>
                    {result ? <CheckCircle2 className="pop" /> : <CircleX />} {result ? 'Correct!' : 'Incorrect'}
                    {last && <Trophy className="pop text-gold" />}
                  </h2>
                  {!result && <p className="font-bold">Correct answer: {answers.short ? answers.key : answers.key.split(',').map(k => k.trim()).join(', ')}</p>}
                  {question.explanation && (
                    <div className="reading mt-2">
                      <MarkdownRenderer>{question.explanation}</MarkdownRenderer>
                    </div>
                  )}
                </>
              ) : (
                <p className="hidden font-bold text-muted-foreground sm:block">
                  {!answers.key ? 'Ungraded question' : answers.short ? 'Press Enter to check' :
                    `Use 1–${answers.options.length} to select${answers.multiple ? ' and Enter to check' : ''}`}
                </p>
              )}
              {saving && <p role="status" className="text-sm">Saving {saving}…</p>}
            </div>
            {(answered || !answers.key || manual) && (
              <Button disabled={busy || (Boolean(answers.key) && !answered && !answers.canCheck)}
                onClick={answered || !answers.key ? advance : answers.check}
                className="shrink-0 sm:ml-auto sm:min-w-44">
                {answered ? last ? 'Complete Quiz' : 'Next Question'
                  : !answers.key ? last ? 'Skip and finish' : 'Skip question'
                  : answers.multiple ? 'Check Answers' : 'Check Answer'}
                <ArrowRight size={20} />
              </Button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
