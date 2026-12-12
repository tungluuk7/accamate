import { BookOpen } from 'lucide-react';
import type { ReactNode } from 'react';

type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  children?: ReactNode;
  fullPage?: boolean;
};

export function EmptyState({ title, description, icon, children, fullPage }: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 p-6 text-center ${fullPage ? 'min-h-[65dvh]' : ''}`}>
      <span className="rounded-2xl bg-blush p-4 text-brand">{icon ?? <BookOpen />}</span>
      <h2>{title}</h2>
      {description && <p className="max-w-sm text-muted-foreground">{description}</p>}
      {children}
    </div>
  );
}
