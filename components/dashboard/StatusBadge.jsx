import { cn } from "@/lib/utils";

const TONES = {
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-700",
  unpaid: "border-amber-500/30 bg-amber-500/10 text-amber-700",
  accepted: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700",
  verified: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700",
  active: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700",
  suspended: "border-destructive/30 bg-destructive/10 text-destructive",
  completed: "border-sky-500/30 bg-sky-500/10 text-sky-700",
  paid: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700",
  succeeded: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700",
  rejected: "border-border bg-secondary text-muted-foreground",
  cancelled: "border-border bg-secondary text-muted-foreground",
  refunded: "border-border bg-secondary text-muted-foreground",
  failed: "border-destructive/30 bg-destructive/10 text-destructive",
};

export function StatusBadge({ value, className }) {
  if (!value) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        TONES[value] ?? "border-border bg-secondary text-muted-foreground",
        className
      )}
    >
      {value}
    </span>
  );
}