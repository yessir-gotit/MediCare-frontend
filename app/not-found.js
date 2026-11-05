import Link from "next/link";
import { ArrowRight, SearchX } from "lucide-react";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-muted-foreground">
        <SearchX className="h-5 w-5" />
      </span>
      <p className="mt-4 font-display text-5xl font-semibold text-primary">404</p>
      <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground">
        We could not find that page
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        The link may be old, or the doctor profile may have been removed. Try searching for a
        specialist instead.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/find-doctors"
          className="inline-flex h-11 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-strong"
        >
          Find doctors
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-full border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
        >
          Back home
        </Link>
      </div>
    </section>
  );
}