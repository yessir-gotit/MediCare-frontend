import { Suspense } from "react";
import { Hero, HeroSkeleton } from "@/components/home/Hero";
import { FeaturedSection, GridSkeleton } from "@/components/home/FeaturedSection";
import { Specializations } from "@/components/home/Specializations";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Stories } from "@/components/home/Stories";
import { WhyChoose } from "@/components/home/WhyChoose";
import { Reveal } from "@/components/home/Reveal";

function FeaturedFallback() {
  return (
    <section className="border-t border-border bg-card/60 py-20" aria-hidden="true">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl space-y-3">
          <div className="h-4 w-48 animate-pulse rounded-md bg-secondary" />
          <div className="h-9 w-80 max-w-full animate-pulse rounded-lg bg-secondary" />
          <div className="h-5 w-full max-w-xl animate-pulse rounded-md bg-secondary" />
        </div>
        <div className="mt-10">
          <GridSkeleton />
        </div>
      </div>
    </section>
  );
}

function StoriesFallback() {
  return (
    <section className="border-t border-border bg-card/60 py-20" aria-hidden="true">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl space-y-3">
          <div className="h-4 w-48 animate-pulse rounded-md bg-secondary" />
          <div className="h-9 w-80 max-w-full animate-pulse rounded-lg bg-secondary" />
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-xl border border-border bg-secondary/60"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Suspense fallback={<HeroSkeleton />}>
        <Hero />
      </Suspense>
      <Suspense fallback={<FeaturedFallback />}>
        <FeaturedSection />
      </Suspense>
      <Reveal>
        <Specializations />
      </Reveal>
      <HowItWorks />
      <Suspense fallback={<StoriesFallback />}>
        <Stories />
      </Suspense>
      <WhyChoose />
    </>
  );
}
