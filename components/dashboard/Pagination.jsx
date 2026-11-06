"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

const BTN =
  "inline-flex h-9 min-w-9 items-center gap-1 rounded-full border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50";

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3 pt-4">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className={BTN}
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        Previous
      </button>
      <p className="text-sm tabular-nums text-muted-foreground">
        Page {page} of {pages}
      </p>
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
        className={BTN}
      >
        Next
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}