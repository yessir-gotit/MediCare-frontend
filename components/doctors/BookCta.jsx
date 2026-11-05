"use client";

import Link from "next/link";
import { ArrowRight, CalendarCheck } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";

export function BookCta({ doctorId }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <span className="block h-11 w-full animate-pulse rounded-full bg-secondary" aria-hidden="true" />;
  }

  if (user?.role === "patient") {
    return (
      <Link
        href={`/dashboard/appointments/new?doctor=${doctorId}`}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary-strong hover:shadow-md"
      >
        <CalendarCheck className="h-4 w-4" />
        Book appointment
      </Link>
    );
  }

  if (user) {
    return (
      <p className="rounded-lg border border-border bg-secondary/60 px-3 py-2.5 text-center text-sm text-muted-foreground">
        Only patient accounts can book appointments.
      </p>
    );
  }

  return (
    <Link
      href={`/login?next=${encodeURIComponent(`/doctors/${doctorId}`)}`}
      className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary-strong hover:shadow-md"
    >
      Sign in to book
      <ArrowRight className="h-4 w-4" />
    </Link>
  );
}