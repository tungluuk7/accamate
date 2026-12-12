import type { ComponentPropsWithoutRef } from 'react';

export function Card({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      className={`rounded-md border border-border bg-background shadow-sm dark:border-border-dark dark:bg-surface-dark ${className}`}
      {...props}
    />
  );
}
