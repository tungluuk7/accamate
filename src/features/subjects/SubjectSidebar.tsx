import { Card } from '@/components/ui/Card';
import { useRouter } from 'next/navigation';
import { Calculator, AlertCircle, Flag, BookHeart } from 'lucide-react';
import type { SubjectData } from './queries';

export function SubjectSidebar({ subjectId, summary }: {
  subjectId: string;
  summary: SubjectData['summary'];
}) {
  const router = useRouter();
  const { progress, mistakesCount, flaggedCount } = summary;
  return (
    <div className="space-y-6">

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Calculator className="w-5 h-5 text-acca" />
          <h3 className="font-bold text-text-primary dark:text-text-darkPrimary">Formula Book</h3>
        </div>
        <button onClick={() => router.push(`/dashboard/${subjectId}/formulas`)} className="w-full py-2 border border-border dark:border-border-dark rounded text-text-primary dark:text-text-darkPrimary hover:border-acca transition-colors text-sm font-medium">
          View All Formulas
        </button>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-5 h-5 rounded-full border-2 border-acca border-t-transparent animate-spin"></div>
          <h3 className="font-bold text-text-primary dark:text-text-darkPrimary">Progress</h3>
        </div>
        <div className="relative w-32 h-32 mx-auto">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="8" fill="none" className="text-surface dark:text-background-dark" />
            <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="8" fill="none" strokeDasharray="251.2" strokeDashoffset={251.2 - (251.2 * progress) / 100} className="text-acca transition-all duration-1000 ease-out" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-black text-acca">{progress}%</span>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-5">
          <AlertCircle className="w-5 h-5 text-text-primary dark:text-text-darkPrimary" />
          <h3 className="font-bold text-text-primary dark:text-text-darkPrimary">Review Center</h3>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded border border-border dark:border-border-dark bg-surface dark:bg-background-dark">
            <div className="flex justify-between items-end mb-3">
              <div>
                <span className="text-3xl font-black text-acca leading-none mr-2">{mistakesCount}</span>
                <span className="text-sm text-text-secondary dark:text-text-darkSecondary">mistakes</span>
              </div>
            </div>
            <button onClick={() => router.push(`/dashboard/${subjectId}/quiz/mistakes`)} disabled={mistakesCount === 0} className={`w-full py-2.5 rounded font-medium transition-colors ${mistakesCount > 0 ? 'bg-acca hover:bg-acca-dark text-white' : 'bg-background dark:bg-surface-dark text-text-secondary cursor-not-allowed border border-border dark:border-border-dark'}`}>
              Redo Mistakes
            </button>
          </div>

          <div className="p-4 rounded border border-border dark:border-border-dark bg-surface dark:bg-background-dark">
            <div className="flex justify-between items-end mb-3">
              <div>
                <span className="text-3xl font-black text-[#EAB308] leading-none mr-2">{flaggedCount}</span>
                <span className="text-sm text-text-secondary dark:text-text-darkSecondary">flagged</span>
              </div>
              <Flag className="w-5 h-5 text-[#EAB308] opacity-50 mb-1" />
            </div>
            <button onClick={() => router.push(`/dashboard/${subjectId}/quiz/flagged`)} disabled={flaggedCount === 0} className={`w-full py-2.5 rounded font-medium transition-colors ${flaggedCount > 0 ? 'bg-[#EAB308] hover:bg-[#CA8A04] text-white' : 'bg-background dark:bg-surface-dark text-text-secondary cursor-not-allowed border border-border dark:border-border-dark'}`}>
              Review Flagged
            </button>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <BookHeart className="w-5 h-5 text-[#EAB308]" />
          <h3 className="font-bold text-text-primary dark:text-text-darkPrimary">Personal Notebook</h3>
        </div>
        <p className="text-sm text-text-secondary dark:text-text-darkSecondary mb-4">
          Review your own mnemonics and saved tips.
        </p>
        <button
          onClick={() => router.push(`/dashboard/${subjectId}/personal-notes`)}
          className="w-full py-2 bg-[#FEF9C3] hover:bg-[#FDE047] dark:bg-[#713F12] dark:hover:bg-[#854D0E] text-[#854D0E] dark:text-[#FEF9C3] rounded transition-colors text-sm font-bold"
        >
          Open Notebook
        </button>
      </Card>

    </div>
  );
}
