import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { loadFeaturedDoctors } from "@/lib/home-loaders";
import { formatFee, initials } from "@/lib/api";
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
    <div className="grid gap-4.5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => i).map((i) => (
        <div
          key={i}
          className="h-[188px] animate-pulse rounded-xl border border-border bg-card/60"
        />
      ))}
    </div>
  );
}

// Compact directory card: who, specialty, experience, fee. Everything a patient
// needs to compare without opening a profile.
function DoctorRow({ doctor, index }) {
  return (
    <Reveal delay={Math.min(index * 0.06, 0.18)} y={16} className="h-full min-w-0">
      <Link
        href={`/doctors/${doctor._id}`}
        className="group flex h-full flex-col rounded-xl border border-border bg-card p-4 pb-0 transition-colors hover:border-ring lg:px-5.5 lg:pt-5 lg:pb-0"
      >
        <div className="grid grid-cols-[41px_minmax(0,1fr)] items-center gap-3.5 lg:grid-cols-[46px_minmax(0,1fr)]">
          <span className="grid h-[41px] w-[41px] place-items-center rounded-full bg-sage text-xs font-semibold text-foreground lg:h-[46px] lg:w-[46px]">
            {initials(doctor.doctorName)}
          </span>
          <div className="min-w-0">
            <h3 className="truncate font-display text-[21px] leading-[1.12] font-semibold tracking-[-0.018em] text-foreground lg:text-[23px]">
              {doctor.doctorName}
            </h3>
            <p className="mt-0.5 truncate text-sm leading-[1.3] font-medium text-foreground lg:text-[15px]">
              {doctor.specialization}
            </p>
          </div>
        </div>

        <p className="mt-3.5 text-sm leading-[1.4] text-muted-foreground lg:mt-4 lg:text-[15px]">
          {doctor.experience} years of experience
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border py-2.5 pt-2.5 lg:mt-3 lg:pt-[19px]">
          <p className="flex items-baseline gap-1.5 whitespace-nowrap text-sm text-muted-foreground">
            <span className="text-[18px] font-semibold text-foreground tabular-nums lg:text-[19px]">
              {formatFee(doctor.consultationFee)}
            </span>
            per visit
          </p>
          <span className="flex min-h-11 items-center gap-2.5 text-sm font-semibold text-foreground group-hover:underline group-hover:underline-offset-5">
            View profile
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </Link>
    </Reveal>
  );
}

function DoctorCardStack({ doctors }) {
  return doctors.map((doctor, index) => (
    <li key={doctor._id} className="min-w-0">
      <DoctorRow doctor={doctor} index={index} />
    </li>
  ));
}

export async function FeaturedSection() {
  const doctors = await loadFeaturedDoctors(3);

  return (
    <section className="py-9 lg:py-12.5" aria-labelledby="directory-heading">
      <div className="shell">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2
              id="directory-heading"
              className="display-2 text-foreground scroll-mt-24 text-[2.1rem] leading-[1.06] sm:text-[3rem]"
            >
              Featured doctors
            </h2>
            <p className="mt-2.5 text-[15px] text-muted-foreground">
              Top-rated specialists, ranked by patient reviews.
            </p>
          </div>
          <Link
            href="/find-doctors"
            className="inline-flex min-h-11 items-center gap-2.5 text-[15px] font-medium underline-offset-[6px] hover:underline sm:mt-3"
          >
            View all doctors
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-5">
          {doctors?.length ? (
            <ul className="grid gap-3.5 lg:grid-cols-3 lg:gap-4.5">
              <DoctorCardStack doctors={doctors} />
            </ul>
          ) : (
            <FeaturedEmpty />
          )}
        </div>
      </div>
    </section>
  );
}

export { GridSkeleton };