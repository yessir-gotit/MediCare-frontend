import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  ChevronRight,
  Clock,
  CreditCard,
  Search,
  Star,
  Stethoscope,
  Users,
  FileText,
} from "lucide-react";
import { loadFeaturedDoctors, loadPublicStats } from "@/lib/home-loaders";
import { formatFee, formatRating, initials } from "@/lib/api";
import { Reveal } from "@/components/home/Reveal";

const STAT_ROWS = [
  { key: "totalDoctors", label: "Verified doctors", icon: Stethoscope },
  { key: "totalPatients", label: "Patients registered", icon: Users },
  { key: "totalAppointments", label: "Appointments booked", icon: CalendarCheck },
  { key: "totalReviews", label: "Patient reviews", icon: FileText },
];

const MINI_STEPS = [
  { icon: Search, text: "Search verified doctors by specialty and fee" },
  { icon: CalendarCheck, text: "Pick a day and time, pay with Stripe" },
  { icon: FileText, text: "Meet your doctor, get your prescription" },
];

function StatValue({ value }) {
  return (
    <span className="font-display text-base font-semibold tabular-nums text-foreground">
      {value === null ? "—" : value.toLocaleString("en-US")}
    </span>
  );
}

function HeroSkeleton() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-20 pt-12 sm:px-6 md:pb-28 md:pt-16">
      <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-6">
          <div className="h-7 w-44 animate-pulse rounded-full bg-secondary" />
          <div className="h-13 w-full max-w-xl animate-pulse rounded-lg bg-secondary" />
          <div className="h-13 w-4/5 max-w-lg animate-pulse rounded-lg bg-secondary" />
          <div className="h-5 w-96 max-w-full animate-pulse rounded-md bg-secondary" />
          <div className="h-11 w-64 animate-pulse rounded-full bg-secondary" />
        </div>
        <div className="h-130 w-full animate-pulse rounded-2xl border border-border bg-secondary/60" />
      </div>
    </section>
  );
}

export async function Hero() {
  const [stats, featured] = await Promise.all([loadPublicStats(), loadFeaturedDoctors(6)]);
  const doctor = featured?.[0] ?? null;

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-20 pt-12 sm:px-6 md:pb-28 md:pt-16">
      <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div>
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
              </span>
              Verified doctors across Bangladesh
            </p>
          </Reveal>

          <Reveal delay={0.08}>
            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-[3.4rem]">
              The right doctor,{" "}
              <em className="italic text-primary">without the waiting room.</em>
            </h1>
          </Reveal>

          <Reveal delay={0.16}>
            <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-muted-foreground">
              Search verified specialists by fee, experience, and real patient ratings. Book a
              slot, pay securely, and receive your prescription — all in one place.
            </p>
          </Reveal>

          <Reveal delay={0.24}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/find-doctors"
                className="flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary-strong hover:shadow-md"
              >
                Find a doctor
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#how-it-works"
                className="flex h-11 items-center rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent"
              >
                How booking works
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.32}>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <BadgeCheck className="h-3.5 w-3.5 text-primary" />
                Every profile admin-verified
              </li>
              <li className="flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 text-primary" />
                Payments secured by Stripe
              </li>
              <li className="flex items-center gap-1.5">
                <CalendarCheck className="h-3.5 w-3.5 text-primary" />
                Reschedule up to 24 hours before
              </li>
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.15} y={18} className="min-w-0">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xl shadow-primary/10">
            {doctor ? (
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-4">
                  <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-base font-semibold text-primary">
                    {initials(doctor.doctorName)}
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate font-semibold text-foreground">
                      <Link
                        href={`/doctors/${doctor._id}`}
                        className="truncate transition-colors hover:text-primary hover:underline"
                      >
                        {doctor.doctorName}
                      </Link>
                      <BadgeCheck className="h-4 w-4 shrink-0 text-primary" aria-label="Verified doctor" />
                    </p>
                    <p className="mt-0.5 truncate text-sm text-muted-foreground">
                      {doctor.specialization}
                    </p>
                    <p className="mt-1.5 text-[13px] text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {doctor.experience} yrs
                      </span>{" "}
                      experience · {formatRating(doctor.avgRating, doctor.totalReviews)}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    Consultation
                  </p>
                  <p className="font-display text-xl font-semibold text-foreground tabular-nums">
                    {formatFee(doctor.consultationFee)}
                  </p>
                  <Link
                    href={`/doctors/${doctor._id}`}
                    className="mt-1 inline-flex items-center gap-0.5 text-xs font-medium text-primary transition-colors hover:text-primary-strong"
                  >
                    View profile
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-4">
                <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Stethoscope className="h-6 w-6" />
                </span>
                <div>
                  <p className="font-semibold text-foreground">Featured doctors coming soon</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    Run the backend with <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-xs">npm run seed:demo</code>{" "}
                    to see live doctor profiles and ratings here.
                  </p>
                </div>
              </div>
            )}

            {(doctor?.availableDays?.length > 0 || doctor?.availableSlots?.length > 0) && (
              <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
                <Clock className="h-3.5 w-3.5" />
                Next slot: {doctor.availableDays?.[0] ?? "this week"}{" "}
                {doctor.availableSlots?.[0] ?? "—"}
              </p>
            )}

            <div className="my-5 border-t border-border" />

            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold text-foreground">This week on MediCare</h2>
              <span className="text-[11px] text-muted-foreground">live from the platform</span>
            </div>
            <ul className="mt-3.5 space-y-2.5">
              {STAT_ROWS.map((row) => {
                const Icon = row.icon;
                const value = stats ? stats[row.key] : null;
                return (
                  <li key={row.key} className="flex items-center gap-3 text-sm">
                    <Icon className="h-4 w-4 text-primary" />
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className="ml-auto">
                      <StatValue value={value} />
                    </span>
                  </li>
                );
              })}
            </ul>
            {!stats && (
              <p className="mt-3 text-xs text-muted-foreground">
                Live stats are unavailable while the backend is offline.
              </p>
            )}

            <div className="my-5 border-t border-border" />

            <h2 className="text-sm font-semibold text-foreground">Book in three steps</h2>
            <ol className="mt-3.5 space-y-3">
              {MINI_STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li key={step.text} className="flex items-center gap-3 text-[13px]">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-primary/30 font-display text-xs font-semibold text-primary">
                      {index + 1}
                    </span>
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Icon className="h-3.5 w-3.5 text-primary" />
                      {step.text}
                    </span>
                  </li>
                );
              })}
            </ol>

            <div className="mt-5 flex items-center justify-between gap-3">
              <Link
                href="/find-doctors"
                className="flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-strong"
              >
                Start booking
                <ArrowRight className="h-4 w-4" />
              </Link>
              <span className="text-[11px] text-muted-foreground">
                Free account · browsing costs nothing
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export { HeroSkeleton };
