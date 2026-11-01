import Link from "next/link";
import {
  ArrowRight,
  Baby,
  Bone,
  Brain,
  HeartPulse,
  ScanFace,
  Stethoscope,
} from "lucide-react";
import { SPECIALIZATIONS } from "@/lib/home-data";
import { Reveal } from "@/components/home/Reveal";

const ICONS = {
  HeartPulse,
  Brain,
  Bone,
  Baby,
  ScanFace,
  Stethoscope,
};

export function Specializations() {
  return (
    <section className="py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              Browse by specialty
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Find care for what brought you in
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Start with a specialty and narrow down by fee, experience, and ratings — every
              listing is a verified practitioner.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SPECIALIZATIONS.map((spec, index) => {
            const Icon = ICONS[spec.icon] ?? Stethoscope;
            return (
              <Reveal key={spec.slug} delay={Math.min(index * 0.06, 0.24)} y={20} className="min-w-0">
                <Link
                  href={`/find-doctors?specialization=${encodeURIComponent(spec.slug)}`}
                  className="group flex h-full flex-col rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </span>
                  <span className="mt-4 font-display text-lg font-semibold text-foreground">
                    {spec.title}
                  </span>
                  <span className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {spec.blurb}
                  </span>
                  <span className="mt-4 flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition-all group-hover:opacity-100">
                    Browse specialists
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
