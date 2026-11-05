export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6" aria-busy="true">
      <p className="sr-only">Loading…</p>
      <div className="h-6 w-40 animate-pulse rounded-full bg-secondary" />
      <div className="mt-4 h-10 w-96 max-w-full animate-pulse rounded-lg bg-secondary" />
      <div className="mt-3 h-5 w-full max-w-xl animate-pulse rounded-md bg-secondary" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-52 animate-pulse rounded-xl border border-border bg-secondary/60"
          />
        ))}
      </div>
    </div>
  );
}