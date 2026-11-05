export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
      {Icon && <Icon className="mx-auto h-7 w-7 text-muted-foreground" aria-hidden="true" />}
      <p className="mt-3 font-display text-base font-semibold text-foreground">{title}</p>
      {children && (
        <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {children}
        </p>
      )}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3.5"
    >
      <p className="text-sm text-destructive">{message || "Something went wrong."}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-full border border-destructive/40 px-3.5 py-1.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10"
        >
          Try again
        </button>
      )}
    </div>
  );
}

// Skeleton rows keep the final table's height so the page does not jump.
export function TableSkeleton({ rows = 3, columns = 5 }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card" aria-busy="true">
      <p className="sr-only">Loading…</p>
      <div className="h-9 border-b border-border bg-secondary/50" />
      {Array.from({ length: rows }).map((_, row) => (
        <div key={row} className="flex items-center gap-4 border-b border-border px-4 py-4 last:border-0">
          {Array.from({ length: columns }).map((__, col) => (
            <div
              key={col}
              className="h-3.5 animate-pulse rounded bg-secondary"
              style={{ width: `${[22, 30, 12, 14, 10][col % 5]}%` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}