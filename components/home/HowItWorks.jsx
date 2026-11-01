import Link from "next/link";
import { ArrowRight, CalendarCheck, FileText, Search } from "lucide-react";
import { BOOKING_STEPS } from "@/lib/home-data";
import { Reveal } from "@/components/home/Reveal";

const ICONS = {
  Search,
  CalendarCheck,
  FileText,
};

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-t border-border py-20">
      <div className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 sm:px-6">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              No accounts needed to browse
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Three steps from search to prescription
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              The whole flow happens inside your dashboard — request, payment receipt, and
              follow-up, all timestamped and secure.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {BOOKING_STEPS.map((step, index) => {
            const Icon = ICONS[step.icon] ?? Search;
            return (
              <Reveal key={step.index} delay={index * 0.1}>
                <div className="border-t-2 border-primary/30 pt-6">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-4xl font-semibold text-primary/40 tabular-nums">
                      {step.index}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {step.text}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.1}>
          <div className="mt-12">
            <Link
              href="/find-doctors"
              className="flex h-11 w-fit items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary-strong hover:shadow-md"
            >
              Try step one now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
