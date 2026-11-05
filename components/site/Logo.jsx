import Link from "next/link";
import { cn } from "@/lib/utils";

// Typographic lockup: serif lowercase wordmark + tracked caps. No icon.
const SIZES = {
  md: { serif: "text-[1.4rem]", caps: "text-[0.62rem] tracking-[0.28em]" },
  lg: { serif: "text-[1.8rem]", caps: "text-[0.68rem] tracking-[0.32em]" },
};

export function Logo({ className, size = "md", tone = "default" }) {
  const s = SIZES[size] ?? SIZES.md;
  const inverse = tone === "inverse";

  return (
    <Link
      href="/"
      aria-label="MediCare Connect home"
      className={cn("group inline-flex items-baseline gap-2 leading-none", className)}
    >
      <span
        className={cn(
          "font-display font-semibold tracking-[-0.035em]",
          s.serif,
          inverse ? "text-primary-foreground" : "text-foreground"
        )}
      >
        medicare
      </span>
      <span
        className={cn(
          "font-semibold uppercase transition-colors",
          s.caps,
          inverse
            ? "text-primary-foreground/80 group-hover:text-primary-foreground"
            : "text-primary group-hover:text-foreground"
        )}
      >
        connect
      </span>
    </Link>
  );
}