'use client';

import { Button } from '@/components/ui/Button';

export default function LoadError({ resource }: { resource: string }) {
  return (
    <div role="alert" className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center bg-surface dark:bg-background-dark">
      <p>Couldn’t load {resource}. Please try again.</p>
      <Button onClick={() => window.location.reload()}>Try again</Button>
    </div>
  );
}
