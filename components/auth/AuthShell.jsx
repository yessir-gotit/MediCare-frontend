import { BadgeCheck, CalendarCheck, CreditCard } from "lucide-react";
import { Logo } from "@/components/site/Logo";

const PROOF = [
  {
    icon: BadgeCheck,
    title: "Admin-verified doctors",
    detail: "Every profile is checked before it goes live.",
  },
  {
    icon: CreditCard,
    title: "Payments secured by Stripe",
    detail: "Card details stay with Stripe, not with us.",
  },
  {
    icon: CalendarCheck,
    title: "One account, full history",
    detail: "Appointments, prescriptions, and payments.",
  },
];

export function AuthShell({ eyebrow, headline, children }) {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm lg:grid lg:grid-cols-[0.92fr_1.08fr]">
        <aside className="flex flex-col bg-primary px-6 py-8 text-primary-foreground sm:px-9 lg:px-11 lg:py-12">
          <Logo tone="inverse" size="lg" />

          <div className="mt-8 lg:my-auto">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-primary-foreground/75">
              {eyebrow}
            </p>
            <p className="mt-3 max-w-[22ch] font-display text-[1.7rem] font-semibold leading-[1.15] tracking-[-0.02em] sm:text-[2.1rem] lg:text-[2.35rem]">
              {headline}
            </p>

            <ul className="hidden space-y-5 pt-10 lg:block">
              {PROOF.map(({ icon: Icon, title, detail }) => (
                <li key={title} className="flex gap-3">
                  <Icon
                    className="mt-0.5 h-4.5 w-4.5 shrink-0 text-primary-foreground/80"
                    strokeWidth={1.75}
                  />
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-primary-foreground/80">
                      {detail}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="border-t border-border px-5 py-8 sm:px-9 sm:py-10 lg:border-l lg:border-t-0 lg:px-12 lg:py-12">
          {children}
        </div>
      </div>
    </section>
  );
}