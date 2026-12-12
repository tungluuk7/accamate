import { formatProgress } from '@/features/progress/summary';

type ProgressProps = {
  label: string;
  value: number;
  max?: number;
};

function percentage(value: number, max: number) {
  return max > 0 ? Math.min(100, Math.max(0, value / max * 100)) : 0;
}

export function ProgressBar({ label, value, max = 100 }: ProgressProps) {
  const percent = percentage(value, max);
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuetext={formatProgress(value, max)}
      aria-valuemin={0} aria-valuemax={100} className="h-3 w-full overflow-hidden rounded-full bg-border">
      <div className="h-full origin-left rounded-full bg-[var(--color-accent)] transition-transform duration-300"
        style={{ transform: `scaleX(${percent / 100})` }} />
    </div>
  );
}

export function ProgressRing({ label, value, max = 100 }: ProgressProps) {
  const percent = percentage(value, max);
  const description = `${value} of ${max} ${label}`;
  return (
    <div className="group relative grid h-24 w-24 shrink-0 place-items-center rounded-full font-display text-xl font-black"
      tabIndex={0} role="img" aria-label={description}>
      <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="10">
        <circle r="43" cx="50" cy="50" stroke="var(--color-border)" />
        {percent > 0 && <circle r="43" cx="50" cy="50" stroke="var(--color-accent)" strokeLinecap="round"
          pathLength={100} strokeDasharray={100} strokeDashoffset={100 - percent} />}
      </svg>
      {max ? formatProgress(value, max) : '—'}
      <span role="tooltip" className="absolute left-0 top-full z-10 hidden w-44 rounded-xl bg-foreground p-3 text-sm text-background group-hover:block group-focus:block">
        {description}
      </span>
    </div>
  );
}
