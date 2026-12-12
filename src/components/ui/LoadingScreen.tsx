import { Loader2 } from 'lucide-react';

export function LoadingScreen() {
  return (
    <div role="status" className="min-h-screen flex items-center justify-center bg-surface dark:bg-background-dark">
      <Loader2 aria-hidden="true" className="w-10 h-10 animate-spin text-acca motion-reduce:animate-none" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
