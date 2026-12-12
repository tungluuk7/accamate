type ProgressBarProps = {
  label: string;
  value: number;
  max?: number;
  compact?: boolean;
};

export function ProgressBar({ label, value, max = 100, compact }: ProgressBarProps) {
  const percent = max > 0 ? Math.min(100, Math.max(0, value / max * 100)) : 0;
  const track = compact
    ? 'w-32 bg-background dark:bg-surface-dark'
    : 'w-full bg-surface dark:bg-background-dark border border-border dark:border-border-dark';
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(percent)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`h-2 rounded-full overflow-hidden ${track}`}
    >
      <div
        className="h-full bg-acca transition-[width] duration-500 motion-reduce:transition-none"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
