import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, FileText, Settings, ChevronRight, PlayCircle } from 'lucide-react';
import type { SubjectData } from './queries';

export function SubjectTabs({ subjectId, data }: { subjectId: string; data: SubjectData }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'notebook' | 'practice' | 'resources'>('notebook');
  const { theoryChapters, practiceChapters, resourcesList, summary } = data;

  return (
    <div className="lg:col-span-2 space-y-6">
      <Card className="flex p-1">
        <button onClick={() => setActiveTab('notebook')} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded text-sm font-medium transition-colors ${activeTab === 'notebook' ? 'bg-acca-light text-acca dark:bg-[#7F1D1D] dark:text-[#FCA5A5]' : 'text-text-secondary hover:text-text-primary dark:hover:text-text-darkPrimary'}`}><BookOpen className="w-4 h-4" /> Notebook</button>
        <button onClick={() => setActiveTab('resources')} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded text-sm font-medium transition-colors ${activeTab === 'resources' ? 'bg-acca-light text-acca dark:bg-[#7F1D1D] dark:text-[#FCA5A5]' : 'text-text-secondary hover:text-text-primary dark:hover:text-text-darkPrimary'}`}><FileText className="w-4 h-4" /> Resources</button>
        <button onClick={() => setActiveTab('practice')} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded text-sm font-medium transition-colors ${activeTab === 'practice' ? 'bg-acca-light text-acca dark:bg-[#7F1D1D] dark:text-[#FCA5A5]' : 'text-text-secondary hover:text-text-primary dark:hover:text-text-darkPrimary'}`}><Settings className="w-4 h-4" /> Practice</button>
      </Card>

      <Card className="p-6 min-h-[400px]">

        {activeTab === 'notebook' && (
          <div className="space-y-4">
            <h3 className="font-bold text-text-primary dark:text-text-darkPrimary mb-4">Theory Chapters</h3>
            {theoryChapters.length === 0 ? <p className="text-text-secondary text-sm">No theory chapters found.</p> : (
              theoryChapters.map((chapter) => (
                <div key={chapter.id} onClick={() => router.push(`/dashboard/${subjectId}/notes/${chapter.id}`)} className="flex items-center justify-between p-4 bg-surface dark:bg-background-dark rounded border border-border dark:border-border-dark hover:border-acca transition-colors cursor-pointer group">
                  <div>
                    <h4 className="font-medium text-text-primary dark:text-text-darkPrimary group-hover:text-acca transition-colors">{chapter.title}</h4>
                    <p className="text-xs text-text-secondary mt-1">Review theory and summaries</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-text-secondary group-hover:text-acca transition-colors" />
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'practice' && (
          <div className="space-y-4">
            <h3 className="font-bold text-text-primary dark:text-text-darkPrimary mb-4">Practice Sections</h3>
            {practiceChapters.length === 0 ? <p className="text-text-secondary text-sm">No practice sections found.</p> : (
              practiceChapters.map((chapter) => {
                const { total, correct: correctInChapter } = summary.chapters.get(chapter.id)
                  ?? { total: 0, correct: 0 };
                const isCompleted = total > 0 && correctInChapter === total;

                return (
                  <div key={chapter.id} className="flex flex-col md:flex-row md:items-center justify-between p-5 bg-surface dark:bg-background-dark rounded border border-border dark:border-border-dark hover:border-acca transition-all shadow-sm">
                    <div className="mb-4 md:mb-0">
                      <h4 className="font-bold text-text-primary dark:text-text-darkPrimary">{chapter.title}</h4>
                      <div className="flex items-center gap-3 mt-2">
                        <ProgressBar compact label={chapter.title} value={correctInChapter} max={total} />
                        <span className="text-xs text-text-secondary font-medium">
                          {correctInChapter}/{total} questions mastered
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="compact"
                        className="flex-1 md:flex-none"
                        onClick={() => router.push(`/dashboard/${subjectId}/quiz/${chapter.id}`)}
                      >
                        Restart
                      </Button>

                      <Button
                        size="compact"
                        onClick={() => router.push(`/dashboard/${subjectId}/quiz/${chapter.id}?mode=continue`)}
                        disabled={isCompleted || total === 0}
                        className="flex-1 md:flex-none enabled:shadow-md"
                      >
                        <PlayCircle className="w-4 h-4" />
                        {correctInChapter > 0 ? 'Continue' : 'Start'}
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'resources' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
            <h3 className="font-bold text-text-primary dark:text-text-darkPrimary mb-4">Study Resources</h3>
            {resourcesList.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-12">
                <FileText className="w-12 h-12 text-text-secondary mb-4 opacity-50" />
                <p className="text-sm text-text-secondary">No resources found.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {resourcesList.map((res) => (
                  <div key={res.id} className="flex flex-col md:flex-row md:items-center justify-between p-5 bg-surface dark:bg-background-dark rounded-md border border-border dark:border-border-dark hover:border-acca transition-colors group shadow-sm">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-background dark:bg-surface-dark rounded border border-border dark:border-border-dark shrink-0">
                        {res.resource_type === 'VIDEO' ? <PlayCircle className="w-6 h-6 text-[#3B82F6]" /> : <FileText className="w-6 h-6 text-acca" />}
                      </div>
                      <div>
                        <h4 className="font-bold text-text-primary dark:text-text-darkPrimary group-hover:text-acca transition-colors">{res.title}</h4>
                        <p className="text-sm text-text-secondary mt-1 leading-relaxed">{res.description}</p>
                      </div>
                    </div>
                    <a href={res.url} target="_blank" rel="noopener noreferrer" className="mt-4 md:mt-0 shrink-0 px-6 py-2 border-2 border-border dark:border-border-dark rounded font-medium text-text-primary dark:text-text-darkPrimary hover:border-acca hover:text-acca transition-colors text-center">
                      {res.resource_type === 'VIDEO' ? 'Watch Video' : 'View / Download'}
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
