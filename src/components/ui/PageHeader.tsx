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
      <button type="button" aria-label="Go back" onClick={() => router.back()} className="btn btn-outline shrink-0 px-2">
        <ArrowLeft />
      </button>
      <div className="min-w-0">
        <div className="eyebrow mb-1 flex items-center gap-2 [&>svg]:size-5">{icon}{eyebrow}</div>
        <h1>{title}</h1>
        {description && <p className="mt-1 text-muted-foreground">{description}</p>}
      </div>
    </header>
  );
}
