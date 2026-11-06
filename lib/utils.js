import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Shared so client-rendered dashboard pages can match the metadata title template.
export const SITE_NAME = "MediCare Connect";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Path with updated query params; an empty value removes the key.
export function withParams(pathname, params, updates) {
  const next = new URLSearchParams(params.toString());
  for (const [key, value] of Object.entries(updates)) {
    if (value) next.set(key, value);
    else next.delete(key);
  }
  const qs = next.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}
