import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { loadFeaturedDoctors } from "@/lib/home-loaders";
import { DoctorCard } from "@/components/doctors/DoctorCard";
import { Reveal } from "@/components/home/Reveal";

function FeaturedEmpty() {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
      <p className="font-display text-lg font-semibold text-foreground">
        No featured doctors yet
      </p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        Doctor profiles appear here once the backend is running. Start the API and run{" "}
        <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-xs">
          npm run seed:demo
        </code>{" "}
        to see verified specialists with live ratings.
      </p>
      <Link
        href="/find-doctors"
        className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-full border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent"
      >
        Browse all doctors
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

function GridSkeleton({ count = 3 }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => i).map((i) => (
        <div
          key={i}
          className="h-52 animate-pulse rounded-xl border border-border bg-secondary/60"
        />
      ))}
    </div>
  );
}

export async function FeaturedSection() {
  const doctors = await loadFeaturedDoctors(6);

  return (
    <section className="border-t border-border bg-card/60 py-20">
      <div className="mx-auto w-full max-w-6xl min-w-0 px-4 sm:px-6">
        <Reveal className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Every profile admin-verified
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Featured doctors
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Top-rated verified specialists, ranked by patient reviews and experience. The
                fee you see is the fee you pay.
              </p>
            </div>
            <Link
              href="/find-doctors"
              className="flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-strong"
            >
              View all doctors
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-10">
          {doctors?.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doctor, index) => (
                <DoctorCard key={doctor._id} doctor={doctor} index={index} />
              ))}
            </div>
          ) : (
            <FeaturedEmpty />
          )}
        </div>
      </div>
    </section>
  );
}

export { GridSkeleton };
