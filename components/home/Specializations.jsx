import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Baby,
  Bone,
  Brain,
  HeartPulse,
  ScanFace,
  Stethoscope,
} from "lucide-react";
import { SPECIALIZATIONS } from "@/lib/home-data";
import { cn } from "@/lib/utils";

const ICONS = {
  HeartPulse,
  Brain,
  Bone,
  Baby,
  ScanFace,
  Stethoscope,
};

// Rules between cells: 2 columns on mobile, 3 on tablet, one row of 6 on desktop.
function rule(index) {
  return cn(
    index >= 2 && "border-t border-border",
    "sm:border-t",
    index < 3 && "sm:border-t-0",
    "lg:border-t-0 lg:border-l lg:border-border",
    index === 0 && "lg:border-l-0"
  );
}

export function Specializations() {
  return (
    <section
      id="specialties"
      className="border-y border-border bg-sage py-6"
      aria-labelledby="specialties-heading"
    >
      <div className="shell">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2
            id="specialties-heading"
            className="display-2 text-foreground scroll-mt-24 text-[clamp(2rem,3vw,2.6rem)] leading-[1.1]"
          >
            Browse by specialty
          </h2>
          <Link
            href="/find-doctors"
            className="hidden min-h-11 items-center gap-2.5 text-[15px] font-medium underline-offset-[6px] hover:underline sm:inline-flex"
          >
            All specialties
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <ul className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:mt-6 lg:grid-cols-6">
          {SPECIALIZATIONS.map((spec, index) => {
            const Icon = ICONS[spec.icon] ?? Stethoscope;
            return (
              <li key={spec.slug} className={rule(index)}>
                <Link
                  href={`/find-doctors?specialization=${encodeURIComponent(spec.slug)}`}
                  className={cn(
                    "group flex min-h-14 items-center gap-2.5 py-3.5 pr-2 text-[13px]",
                    "lg:grid lg:min-h-[88px] lg:grid-cols-[minmax(0,1fr)_auto] lg:content-between lg:gap-3.5 lg:gap-x-2 lg:py-2.5 lg:pl-6 lg:pr-3 lg:text-[15px]",
                    index === 0 && "lg:pl-0"
                  )}
                >
                  <Icon
                    className="h-[22px] w-[22px] shrink-0 lg:col-span-2 lg:h-6.5 lg:w-6.5"
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 leading-[1.3] font-medium group-hover:underline group-hover:underline-offset-4">
                    {spec.title === "General Medicine" ? (
                      <>
                        General{" "}
                        <span className="whitespace-nowrap">Medicine</span>
                      </>
                    ) : (
                      spec.title
                    )}
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 lg:justify-self-end"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}