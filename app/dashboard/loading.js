export default function DashboardLoading() {
  return (
    <div className="space-y-8" aria-busy="true">
      <p className="sr-only">Loading dashboard…</p>
      <div className="flex items-center gap-4">
        <div className="h-14 w-14 animate-pulse rounded-full bg-secondary" />
        <div className="space-y-2">
          <div className="h-6 w-52 animate-pulse rounded-md bg-secondary" />
          <div className="h-4 w-32 animate-pulse rounded-md bg-secondary" />
        </div>
      </div>
      <div className="h-40 animate-pulse rounded-xl border border-border bg-secondary/60" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl border border-border bg-secondary/60" />
        ))}
      </div>
    </div>
  );
}