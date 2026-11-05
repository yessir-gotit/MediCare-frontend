"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

const LABELS = ["Poor", "Fair", "Good", "Great", "Excellent"];

export function RatingInput({ id, value, onChange, legend = "Rating" }) {
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-sm font-medium text-foreground">{legend}</legend>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((score) => (
          <label
            key={score}
            className="cursor-pointer rounded-md p-1 text-muted-foreground transition-colors hover:text-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/40"
          >
            <input
              type="radio"
              name={id}
              value={score}
              checked={value === score}
              onChange={() => onChange(score)}
              className="sr-only"
            />
            <Star
              className={cn(
                "h-6 w-6",
                score <= value ? "fill-primary text-primary" : "fill-transparent"
              )}
              aria-hidden="true"
            />
            <span className="sr-only">
              {score} — {LABELS[score - 1]}
            </span>
          </label>
        ))}
        {value ? (
          <span className="ml-1 text-xs text-muted-foreground">{LABELS[value - 1]}</span>
        ) : null}
      </div>
    </fieldset>
  );
}