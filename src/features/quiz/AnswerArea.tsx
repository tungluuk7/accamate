import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer';
import type { QuizQuestionData } from './queries';
import { correctKeys, gradeMultiple, gradeShortAnswer } from './grading';

export function useAnswers(question: QuizQuestionData, onAnswer: (correct: boolean) => void) {
  const [selected, setSelected] = useState<string[]>([]);
  const [text, setText] = useState('');
  const key = question.correct_option?.trim() ?? '';
  const short = question.question_type === 'SHORT_ANSWER';
  const multiple = question.question_type === 'MULTIPLE';
  const options = [
    { letter: 'A', value: question.option_a || 'True' },
    { letter: 'B', value: question.option_b || 'False' },
    { letter: 'C', value: question.option_c },
    { letter: 'D', value: question.option_d },
    { letter: 'E', value: question.option_e },
    { letter: 'F', value: question.option_f },
  ].filter(option => option.value);

  function select(letter: string) {
    if (multiple) {
      setSelected(prev => prev.includes(letter) ? prev.filter(k => k !== letter) : [...prev, letter]);
    } else {
      setSelected([letter]);
      onAnswer(letter === key);
    }
  }

  const canCheck = short ? Boolean(text.trim()) : multiple && selected.length > 0;
  function check() {
    if (canCheck) onAnswer(multiple ? gradeMultiple(key, selected) : gradeShortAnswer(key, text));
  }
  return { selected, text, setText, key, short, multiple, options, select, canCheck, check };
}

export function AnswerArea({ answers, result }: {
  answers: ReturnType<typeof useAnswers>;
  result: boolean | null;
}) {
  const { key, short, text, setText, options, selected, select } = answers;
  const answered = result !== null;

  if (!key) return (
    <p role="status" className="feedback bg-sky text-info">This question has no answer key. Skipping it won’t affect your score.</p>
  );

  if (short) return (
    <label className="block font-bold">
      Your answer
      <input type="text" autoComplete="off" placeholder="Type your answer" value={text}
        onChange={e => setText(e.target.value)} disabled={answered}
        className={`field mt-2 p-4 text-lg ${!answered ? '' : result
          ? 'border-success bg-mint text-success' : 'shake border-destructive bg-coral text-destructive'}`} />
    </label>
  );

  const keys = correctKeys(key);
  return (
    <div className="grid gap-4">
      {options.map(({ letter, value }, index) => {
        const chosen = selected.includes(letter);
        const correct = answered && keys.includes(letter);
        const wrong = answered && chosen && !correct;
        let color = 'border-edge bg-card enabled:hover:border-secondary enabled:hover:bg-sky';
        if (correct) color = 'border-success bg-mint text-success';
        else if (wrong) color = 'shake border-destructive bg-coral text-destructive';
        else if (chosen) color = 'border-secondary bg-sky text-info';
        else if (answered) color = 'border-border bg-muted text-muted-foreground';
        return (
          <button key={letter} type="button" aria-pressed={chosen} data-answer=""
            aria-keyshortcuts={String(index + 1)} onClick={() => select(letter)} disabled={answered}
            className={`flex min-h-16 w-full min-w-0 items-center gap-4 rounded-2xl border-2 border-b-4 p-3 text-left text-lg font-bold enabled:active:translate-y-0.5 sm:px-5 ${color}`}>
            <span className="grid size-9 shrink-0 place-items-center rounded-xl border-2 border-current font-display text-base font-black">
              {letter}
            </span>
            <span className="math min-w-0 flex-1"><MarkdownRenderer inline>{value}</MarkdownRenderer></span>
            {correct || (chosen && !answered) ? <Check aria-label={correct ? 'Correct answer' : 'Selected'} />
              : wrong ? <X aria-label="Incorrect answer" /> :
                <kbd aria-hidden="true" className="hidden text-sm text-muted-foreground sm:block">{index + 1}</kbd>}
          </button>
        );
      })}
    </div>
  );
}
