import Link from "next/link";
import { HeartPulse } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className }) {
  return (
    <Link
      href="/"
      aria-label="MediCare Connect home"
      className={cn("group flex items-center gap-2.5", className)}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm transition-shadow group-hover:shadow-md">
        <HeartPulse className="h-5 w-5" strokeWidth={2.2} />
      </span>
      <span className="font-display text-lg font-semibold tracking-tight text-foreground">
        MediCare <span className="text-primary">Connect</span>
      </span>
    </Link>
  );
}
