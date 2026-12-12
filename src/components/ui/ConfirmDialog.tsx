'use client';

import { useEffect, useId, useRef } from 'react';
import { Button } from './Button';

type ConfirmDialogProps = {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({ title, description, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={onCancel}
      className="m-auto w-[min(26rem,90vw)] rounded-md bg-background p-6 text-text-primary shadow-lg backdrop:bg-black/50 dark:bg-surface-dark dark:text-text-darkPrimary"
    >
      <h2 id={titleId} className="text-xl font-bold">{title}</h2>
      <p id={descriptionId} className="mt-2 text-text-secondary dark:text-text-darkSecondary">{description}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </dialog>
  );
}
