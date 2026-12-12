"use client";

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { BookHeart, Pin, Calendar, Edit3 } from 'lucide-react';
import LoadError from '@/components/ui/LoadError';
import { useResource } from '@/hooks/useResource';
import { loadPersonalNotes } from '@/features/notes/queries';

export default function PersonalNotesPage() {
  const router = useRouter();
  const params = useParams();
  const subjectId = params.subjectId as string;

  const result = useResource(useCallback(() => loadPersonalNotes(subjectId), [subjectId]));
  if (result.status === 'failed') return <LoadError resource="your personal notes" />;
  if (result.status === 'loading') return <LoadingScreen />;
  const notesData = result.data;

  return (
    <div className="min-h-screen bg-surface dark:bg-background-dark p-8 transition-colors">
      <div className="max-w-4xl mx-auto space-y-6">

        <Card className="p-6">
          <PageHeader
            title="Personal Notebook"
            description="Your personal mnemonics and custom tips."
            icon={<BookHeart className="text-[#EAB308]" />}
          />
        </Card>

        {/* Content */}
        {notesData.length === 0 ? (
          <Card className="p-12">
            <EmptyState
              title="No personal notes yet"
              description="Start practicing and pin your own tips to questions!"
              icon={<Edit3 className="w-12 h-12 text-text-secondary opacity-50" />}
            >
              <Button variant="link" onClick={() => router.push(`/dashboard/${subjectId}`)}>
                Go back to Dashboard
              </Button>
            </EmptyState>
          </Card>
        ) : (
          <div className="grid gap-6">
            {notesData.map((item) => (
              <Card key={item.question.id} className="overflow-hidden">

                {/* Sticky Note Giao diện Vàng */}
                <div className="bg-[#FEF9C3] dark:bg-[#713F12] p-6 border-b border-[#FDE047] dark:border-[#854D0E]">
                  <div className="flex items-start gap-3">
                    <Pin className="w-5 h-5 text-[#CA8A04] dark:text-[#FDE047] shrink-0 mt-1" />
                    <div className="text-[#854D0E] dark:text-[#FEF9C3] text-lg font-medium whitespace-pre-wrap leading-relaxed">
                      {item.personal_note}
                    </div>
                  </div>
                  {item.last_attempted && (
                    <div className="flex items-center gap-2 mt-4 text-xs text-[#A16207] dark:text-[#FDE047] opacity-70 ml-8">
                      <Calendar className="w-3 h-3" />
                      Last attempted: {new Date(item.last_attempted).toLocaleDateString()}
                    </div>
                  )}
                </div>

                {/* Câu hỏi gốc để đối chiếu */}
                <div className="p-6">
                  <div className="text-xs font-bold text-text-secondary mb-2 uppercase tracking-wider">Original Question Context</div>
                  <div className="text-text-primary dark:text-text-darkPrimary font-medium opacity-80 leading-relaxed mb-4 italic">
                    &quot;{item.question.content}&quot;
                  </div>
                  {item.question.explanation && (
                    <div className="p-4 bg-surface dark:bg-background-dark rounded text-sm text-text-secondary border border-border dark:border-border-dark">
                      <span className="font-bold mr-2 text-acca">System Explanation:</span>
                      {item.question.explanation}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
