"use client";

import Link from "next/link";
import { ArrowRight, CalendarCheck, CreditCard, FileText, ShieldCheck, Star, User } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { initials } from "@/lib/api";

const ROLE_COPY = {
  patient: {
    label: "Patient",
    blurb: "Book verified specialists, pay securely, and keep every prescription in one place.",
    upcoming: [
      { icon: CalendarCheck, text: "Upcoming and past appointments" },
      { icon: CreditCard, text: "Payment history and receipts" },
      { icon: Star, text: "Reviews you left after a completed visit" },
    ],
  },
  doctor: {
    label: "Doctor",
    blurb: "Publish your schedule, accept requests, and issue prescriptions after the visit.",
    upcoming: [
      { icon: CalendarCheck, text: "Appointment requests waiting on you" },
      { icon: FileText, text: "Prescriptions you issued" },
      { icon: ShieldCheck, text: "Verification status of your public profile" },
    ],
  },
  admin: {
    label: "Admin",
    blurb: "Verify doctors, moderate accounts, and watch platform activity from one place.",
    upcoming: [
      { icon: ShieldCheck, text: "Doctor verification queue" },
      { icon: User, text: "User management and suspensions" },
      { icon: CalendarCheck, text: "All appointments and payments" },
    ],
  },
};

export default function DashboardPage() {
  const { user } = useAuth();
  const copy = ROLE_COPY[user.role] ?? ROLE_COPY.patient;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 font-display text-lg font-semibold text-primary">
            {initials(user.name)}
          </span>
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
              Hello, {user.name}
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-accent-foreground">
                {copy.label}
              </span>{" "}
              · {user.status === "suspended" ? "Account suspended" : "Account active"}
            </p>
          </div>
        </div>
        <Link
          href="/dashboard/profile"
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent"
        >
          <User className="h-4 w-4" />
          Edit profile
        </Link>
      </header>

      <section className="rounded-xl border border-border bg-card p-6">
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{copy.blurb}</p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-3">
          {copy.upcoming.map(({ icon: Icon, text }) => (
            <li
              key={text}
              className="flex items-start gap-2 rounded-lg border border-dashed border-border px-3 py-2.5 text-sm text-muted-foreground"
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              {text}
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/find-doctors"
          className="inline-flex h-11 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-strong"
        >
          Find doctors
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/dashboard/profile"
          className="inline-flex h-11 items-center rounded-full border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
        >
          My profile
        </Link>
      </div>
    </div>
  );
}