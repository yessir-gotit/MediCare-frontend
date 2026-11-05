import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarCheck, FileText, ShieldCheck, Users } from "lucide-react";
import { loadPublicStats } from "@/lib/home-loaders";

export const metadata = {
  title: "About us",
  description:
    "MediCare Connect connects patients with admin-verified doctors: transparent fees, secure Stripe payments, and prescriptions you keep.",
};

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Verification before visibility",
    text: "A doctor profile only appears in search after an admin checks credentials, hospital, and consultation fee.",
  },
  {
    icon: CalendarCheck,
    title: "Scheduling that respects time",
    text: "Patients pick a day and slot that the doctor actually published, so nobody queues for a booking that never existed.",
  },
  {
    icon: FileText,
    title: "One record per visit",
    text: "Appointment, payment, review, and prescription stay linked. No paper slips, no lost dosage instructions.",
  },
  {
    icon: Users,
    title: "Built for three roles",
    text: "Patients, doctors, and admins each get a workspace with exactly the actions their role allows.",
  },
];

const STEPS = [
  {
    index: "01",
    title: "Register and choose a role",
    text: "Patients can book immediately. Doctors get a pending profile that stays private until it is verified.",
  },
  {
    index: "02",
    title: "Admin review",
    text: "Our team verifies qualifications, hospital affiliation, and the consultation fee before approving a profile.",
  },
  {
    index: "03",
    title: "Book, pay, and follow up",
    text: "Stripe handles the payment, the doctor accepts the slot, and the prescription lands in the patient dashboard.",
  },
];

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="font-display text-2xl font-semibold tabular-nums text-foreground">
        {value === null ? "—" : value.toLocaleString("en-US")}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

export default async function AboutPage() {
  const stats = await loadPublicStats();

  return (
    <>
      <section className="border-b border-border bg-card/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 md:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            About MediCare Connect
          </p>
          <h1 className="mt-2 max-w-2xl font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Healthcare booking that starts with trust, not a phone queue
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            We built MediCare Connect around one rule: a patient should never have to guess
            whether a doctor is real, what the visit costs, or when the prescription arrives.
            Every listing is verified, every fee is shown up front, and every visit leaves a
            record.
          </p>

          <div className="mt-8 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Verified doctors" value={stats?.totalDoctors ?? null} />
            <Stat label="Registered patients" value={stats?.totalPatients ?? null} />
            <Stat label="Appointments booked" value={stats?.totalAppointments ?? null} />
            <Stat label="Patient reviews" value={stats?.totalReviews ?? null} />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          How verification works
        </h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map((step) => (
            <li key={step.index} className="rounded-xl border border-border bg-card p-5">
              <p className="font-display text-xl font-semibold text-primary">{step.index}</p>
              <h3 className="mt-2 font-semibold text-foreground">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-border bg-card/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
            What we hold ourselves to
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-3 rounded-xl border border-border bg-card p-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-6">
          <div className="flex items-start gap-3">
            <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              Ready to see who is available? Browse verified specialists by fee, experience, and
              patient rating.
            </p>
          </div>
          <Link
            href="/find-doctors"
            className="inline-flex h-11 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary-strong hover:shadow-md"
          >
            Find a doctor
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}