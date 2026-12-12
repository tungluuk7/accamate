'use client';

import { CloudOff } from 'lucide-react';
import { Button } from './Button';

export default function LoadError({ resource }: { resource: string }) {
  return (
    <div role="alert" className="flex min-h-[65dvh] flex-col items-center justify-center gap-5 p-6 text-center">
      <CloudOff className="size-12 text-destructive" />
      <p>Couldn’t load {resource}. Please try again.</p>
      <Button onClick={() => window.location.reload()}>Try again</Button>
    </div>
  );
}
