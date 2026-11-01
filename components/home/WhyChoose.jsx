import Link from "next/link";
import { ArrowRight, CreditCard, FileText, LayoutDashboard, ShieldCheck } from "lucide-react";
import { WHY_POINTS } from "@/lib/home-data";
import { Reveal } from "@/components/home/Reveal";

const ICONS = {
  ShieldCheck,
  CreditCard,
  FileText,
  LayoutDashboard,
};

export function WhyChoose() {
  return (
    <section className="py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="rounded-2xl bg-primary px-6 py-12 text-primary-foreground sm:px-10 md:px-14 md:py-16">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary-foreground/70">
                Built for trust, not traffic
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Why patients and doctors choose MediCare Connect
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-primary-foreground/80 sm:text-base">
                No listing fees that skew rankings. No inflated ratings. Just verified
                professionals and a booking record everyone can rely on.
              </p>
            </div>

            <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {WHY_POINTS.map((point) => {
                const Icon = ICONS[point.icon] ?? ShieldCheck;
                return (
                  <li key={point.title} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15">
                      <Icon className="h-5 w-5" strokeWidth={2} />
                    </span>
                    <span>
                      <span className="block font-display text-lg font-semibold">
                        {point.title}
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-primary-foreground/80">
                        {point.text}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-12 flex flex-wrap items-center gap-4">
              <Link
                href="/register"
                className="flex h-11 items-center gap-2 rounded-full bg-background px-6 text-sm font-semibold text-foreground shadow-sm transition-all hover:shadow-md"
              >
                Create your free account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/find-doctors"
                className="text-sm font-semibold text-primary-foreground underline underline-offset-4 transition-opacity hover:opacity-85"
              >
                Or browse doctors without signing up
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
