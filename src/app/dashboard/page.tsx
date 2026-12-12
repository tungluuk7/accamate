"use client";

import { Card } from '@/components/ui/Card';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { ProgressBar } from '@/components/ui/ProgressBar';
import Link from 'next/link';
import { PlayCircle, BookOpen } from 'lucide-react';
import LoadError from '@/components/ui/LoadError';
import { useResource } from '@/hooks/useResource';
import { loadDashboard } from '@/features/dashboard/queries';
import { ACCA_SUBJECTS } from '@/lib/constants';

export default function DashboardPage() {

  const result = useResource(loadDashboard);
  if (result.status === 'failed') return <LoadError resource="your dashboard" />;
  if (result.status === 'loading') return <LoadingScreen />;
  const progressData = result.data;

  return (
    <div className="min-h-screen bg-surface dark:bg-background-dark p-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary dark:text-text-darkPrimary">
            Choose your ACCA subject
          </h1>
          <p className="text-text-secondary dark:text-text-darkSecondary mt-2">
            Keep going on your path!
          </p>
        </div>

        {/* Grid danh sách môn học */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {ACCA_SUBJECTS.map((subject) => {
            // Lấy tiến độ thực tế từ State, nếu không có thì mặc định là 0
            const progress = progressData[subject.id] || 0;
            const isStarted = progress > 0;

            return (
              <Card key={subject.id} className="p-6 flex flex-col hover:border-acca transition-colors duration-200">
                <div className="flex-1">
                  <h2 className="text-4xl font-black text-acca mb-2">
                    {subject.id}
                  </h2>
                  <h3 className="text-lg font-medium text-text-primary dark:text-text-darkPrimary leading-tight mb-1">
                    {subject.name}
                  </h3>
                  <p className="text-sm text-text-secondary dark:text-text-darkSecondary font-medium">
                    ({subject.code})
                  </p>
                </div>

                <div className="mt-6 space-y-4">
                  <ProgressBar label={subject.name} value={progress} />

                  <Link
                    href={`/dashboard/${subject.id}`}
                    className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded font-medium transition-colors ${
                      isStarted
                        ? 'bg-acca hover:bg-acca-dark text-white'
                        : 'bg-transparent border-2 border-acca text-acca hover:bg-acca-light dark:hover:bg-background-dark'
                    }`}
                  >
                    {isStarted ? (
                      <>
                        <PlayCircle className="w-5 h-5" />
                        <span>Continue ({progress}%)</span>
                      </>
                    ) : (
                      <>
                        <BookOpen className="w-5 h-5" />
                        <span>Start</span>
                      </>
                    )}
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
