export function LoadingScreen() {
  return (
    <div role="status" className="mx-auto grid w-full max-w-3xl gap-5 p-5 pt-12">
      <span className="sr-only">Loading…</span>
      {[1, 2, 3].map(i => <div key={i} className="h-28 animate-pulse rounded-[20px] bg-muted first:h-48" />)}
    </div>
  );
}
