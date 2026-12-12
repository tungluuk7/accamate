import type { ReactNode } from 'react';

type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  children?: ReactNode;
  fullPage?: boolean;
};

export function EmptyState({ title, description, icon, children, fullPage }: EmptyStateProps) {
  const layout = fullPage ? 'min-h-screen bg-surface dark:bg-background-dark' : '';
  return (
    <div className={`flex flex-col items-center justify-center gap-3 text-center ${layout}`}>
      {icon}
      <h2 className="text-xl font-bold text-text-primary dark:text-text-darkPrimary">{title}</h2>
      {description && <p className="text-text-secondary">{description}</p>}
      {children}
    </div>
  );
}
