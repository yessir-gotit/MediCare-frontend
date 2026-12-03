import { Suspense } from "react";
import { Hero } from "@/components/home/Hero";
import { FeaturedSection, GridSkeleton } from "@/components/home/FeaturedSection";
import { Specializations } from "@/components/home/Specializations";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Stories } from "@/components/home/Stories";

// Static shell first; only the live-data parts stream in behind a skeleton.
function FeaturedFallback() {
  return (
    <section className="py-9 lg:py-12.5" aria-hidden="true">
      <div className="shell">
        <div className="h-4 w-48 animate-pulse rounded-md bg-soft" />
        <div className="mt-2.5 h-11 w-80 max-w-full animate-pulse rounded-lg bg-soft" />
        <div className="mt-5">
          <GridSkeleton />
        </div>
      </div>
    </section>
  );
}

function ActivityFallback() {
  return (
    <section className="py-8.5 lg:py-13.5" aria-hidden="true">
      <div className="shell space-y-4">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-soft" />
        <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-lg bg-soft" />
          ))}
        </div>
        <div className="mt-8 h-56 animate-pulse rounded-xl border border-border bg-soft/60" />
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Specializations />
      <Suspense fallback={<FeaturedFallback />}>
        <FeaturedSection />
      </Suspense>
      <HowItWorks />
      <Suspense fallback={<ActivityFallback />}>
        <Stories />
      </Suspense>
    </>
  );
}