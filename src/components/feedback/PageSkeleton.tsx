export function PageSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 w-48 rounded-[var(--radius-md)] bg-[var(--bg-muted)]" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="h-28 rounded-[var(--radius-lg)] bg-[var(--bg-muted)]" />
        <div className="h-28 rounded-[var(--radius-lg)] bg-[var(--bg-muted)]" />
        <div className="h-28 rounded-[var(--radius-lg)] bg-[var(--bg-muted)]" />
      </div>
      <div className="h-64 rounded-[var(--radius-lg)] bg-[var(--bg-muted)]" />
    </div>
  );
}
