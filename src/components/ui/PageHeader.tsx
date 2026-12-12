'use client';

import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

type PageHeaderProps = {
  title: string;
  icon: ReactNode;
  eyebrow?: string;
  description?: string;
};

export function PageHeader({ title, icon, eyebrow, description }: PageHeaderProps) {
  const router = useRouter();
  return (
    <header className="flex items-center gap-4">
      <button
        type="button"
        aria-label="Go back"
        onClick={() => router.back()}
        className="p-2 rounded-full hover:bg-acca-light dark:hover:bg-background-dark transition-colors"
      >
        <ArrowLeft className="w-6 h-6 text-text-secondary" />
      </button>
      <div>
        {eyebrow && <div className="text-acca text-sm font-bold uppercase tracking-wider mb-1">{eyebrow}</div>}
        <h1 className={`font-black text-text-primary dark:text-text-darkPrimary flex items-center gap-3 ${eyebrow ? 'text-2xl' : 'text-3xl'}`}>
          {icon} {title}
        </h1>
        {description && <p className="text-text-secondary mt-1">{description}</p>}
      </div>
    </header>
  );
}
