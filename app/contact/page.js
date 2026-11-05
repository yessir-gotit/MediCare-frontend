import Link from "next/link";
import { ArrowRight, Clock, Mail, MapPin, Phone, ShieldAlert } from "lucide-react";

export const metadata = {
  title: "Contact us",
  description:
    "Reach the MediCare Connect support team by phone or email, or call the 24/7 emergency hotline.",
};

const CHANNELS = [
  {
    icon: Phone,
    title: "Support hotline",
    value: "+880 9612-345678",
    href: "tel:+8809612345678",
    note: "Sat–Thu, 9:00–18:00",
  },
  {
    icon: Mail,
    title: "Email",
    value: "support@medicareconnect.example",
    href: "mailto:support@medicareconnect.example",
    note: "Replies within one business day",
  },
  {
    icon: MapPin,
    title: "Office",
    value: "House 12, Road 5, Dhanmondi, Dhaka 1205",
    note: "Visits by appointment",
  },
];

const TOPICS = [
  {
    title: "Booking or payment trouble",
    text: "Log in and open your appointments list first — a pending payment can be retried from there. If the charge succeeded but the slot still shows unpaid, email us the appointment ID.",
  },
  {
    title: "Doctor verification",
    text: "New doctor profiles stay hidden until an admin reviews them. Send your credentials and hospital details from your registered email and we will review the queue.",
  },
  {
    title: "Account access",
    text: "Password resets and suspensions are handled by our admin team. Include the email address on the account so we can verify ownership.",
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="border-b border-border bg-card/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 md:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Contact us
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            We answer in plain language
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Questions about a booking, a payment, or a doctor profile? Reach the support team
            through any channel below.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          {CHANNELS.map(({ icon: Icon, title, value, href, note }) => (
            <div key={title} className="rounded-xl border border-border bg-card p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Icon className="h-4.5 w-4.5" />
              </span>
              <h2 className="mt-3 text-sm font-semibold text-foreground">{title}</h2>
              {href ? (
                <a
                  href={href}
                  className="mt-1 block text-sm font-medium break-words text-primary hover:text-primary-strong"
                >
                  {value}
                </a>
              ) : (
                <p className="mt-1 text-sm font-medium text-foreground">{value}</p>
              )}
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                {note}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/25 bg-accent/60 p-5">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-semibold text-foreground">Medical emergency?</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Call the national emergency line first. MediCare Connect books routine visits — it
                is not an emergency service.
              </p>
            </div>
          </div>
          <a
            href="tel:999"
            className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-strong"
          >
            Call 999
          </a>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          Before you write in
        </h2>
        <div className="mt-5 space-y-3">
          {TOPICS.map((topic) => (
            <div key={topic.title} className="rounded-xl border border-border bg-card p-5">
              <h3 className="text-sm font-semibold text-foreground">{topic.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{topic.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/find-doctors"
            className="inline-flex h-11 items-center gap-1.5 rounded-full border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent"
          >
            Browse doctors
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/login"
            className="inline-flex h-11 items-center rounded-full px-5 text-sm font-semibold text-primary transition-colors hover:text-primary-strong"
          >
            Go to your dashboard
          </Link>
        </div>
      </section>
    </>
  );
}