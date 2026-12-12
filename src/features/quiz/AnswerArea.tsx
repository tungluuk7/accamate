import { Button } from '@/components/ui/Button';
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer';
import { useState } from 'react';
import { CheckSquare } from 'lucide-react';
import type { QuizQuestionData } from './queries';
import { correctKeys, gradeMultiple, gradeShortAnswer } from './grading';

export function AnswerArea({ question, result, onAnswer, onSkip, isLast }: {
  question: QuizQuestionData;
  result: boolean | null;
  onAnswer: (correct: boolean) => void;
  onSkip: () => void;
  isLast: boolean;
}) {
  const [selectedSingle, setSelectedSingle] = useState<string | null>(null);
  const [selectedMultiple, setSelectedMultiple] = useState<string[]>([]);
  const [shortAnswerValue, setShortAnswerValue] = useState("");
  const isAnswered = result !== null;
  const isCorrect = result === true;
  const correctOption = question.correct_option?.trim() ?? '';
  const qType = question.question_type || 'SINGLE';
  const options: [string, string | null | undefined][] = [
    ['A', question.option_a || 'True'],
    ['B', question.option_b || 'False'],
    ['C', question.option_c],
    ['D', question.option_d],
    ['E', question.option_e],
    ['F', question.option_f],
  ];

  function handleManualCheck() {
    onAnswer(qType === 'MULTIPLE'
      ? gradeMultiple(correctOption, selectedMultiple)
      : gradeShortAnswer(correctOption, shortAnswerValue));
  }

  const handleSelectOption = (key: string) => {
    if (isAnswered) return;
    if (qType === 'SINGLE' || question.question_type === 'TRUE_FALSE') {
      setSelectedSingle(key);
      const correct = key === correctOption;
      onAnswer(correct);
    } else if (question.question_type === 'MULTIPLE') {
      setSelectedMultiple(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
    }
  };

  if (!correctOption) {
    return (
      <div className="space-y-3">
        <p role="status">This question has no answer key. Skipping it won’t affect your score.</p>
        <button className="font-medium text-acca underline" onClick={onSkip}>
          {isLast ? 'Skip and finish' : 'Skip question'}
        </button>
      </div>
    );
  }
  if (qType === 'SHORT_ANSWER') {
    return (
      <div className="flex flex-col gap-4">
        <input type="text" placeholder="Type your answer here..." value={shortAnswerValue} onChange={(e) => setShortAnswerValue(e.target.value)} disabled={isAnswered} className={`w-full p-6 border-2 rounded-md bg-background dark:bg-surface-dark text-text-primary dark:text-text-darkPrimary text-xl focus:outline-none transition-colors ${isAnswered ? (isCorrect ? 'border-[#16A34A] bg-[#F0FDF4] dark:bg-[#14532D]' : 'border-acca bg-acca-light dark:bg-[#7F1D1D]') : 'border-border dark:border-border-dark focus:border-acca'}`} />
        {!isAnswered && (
          <Button size="large" onClick={handleManualCheck} disabled={!shortAnswerValue.trim()}>
            Check Answer
          </Button>
        )}
      </div>
    );
  }

  const keys = correctKeys(correctOption);
  return (
    <div className="flex flex-col gap-3">
      {options.map(([key, value]) => {
        if (!value) return null;
        let style = "bg-background dark:bg-surface-dark border-border dark:border-border-dark text-text-primary dark:text-text-darkPrimary hover:border-acca";
        const isSelected = qType === 'MULTIPLE' ? selectedMultiple.includes(key) : selectedSingle === key;
        if (isAnswered) {

          if (keys.includes(key)) style = "bg-[#F0FDF4] border-[#16A34A] text-[#166534] dark:bg-[#14532D] dark:text-[#4ADE80]";
          else if (isSelected) style = "bg-acca-light border-acca text-acca dark:bg-[#7F1D1D] dark:text-[#FCA5A5]";
          else style = "bg-surface dark:bg-background-dark border-border opacity-50";
        } else if (isSelected) style = "border-acca ring-1 ring-acca";
        return (
          <button key={key} onClick={() => handleSelectOption(key)} disabled={isAnswered} className={`w-full flex items-center p-4 rounded-md border-2 transition-all text-left ${style}`}>
            <span className={`w-8 h-8 flex items-center justify-center rounded mr-4 shrink-0 font-bold ${qType === 'MULTIPLE' ? 'rounded-md border-2' : 'rounded-full border border-current'}`}>{qType === 'MULTIPLE' && isSelected ? <CheckSquare className="w-5 h-5 text-acca" /> : key}</span>
            <span className="text-lg flex-1">
              <MarkdownRenderer inline>{value}</MarkdownRenderer>
            </span>
          </button>
        );
      })}
      {qType === 'MULTIPLE' && !isAnswered && (
        <Button size="large" className="mt-2" onClick={handleManualCheck} disabled={!selectedMultiple.length}>
          Check Answers
        </Button>
      )}
    </div>
  );
}
