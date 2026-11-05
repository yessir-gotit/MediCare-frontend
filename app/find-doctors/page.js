import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, SearchX } from "lucide-react";
import { DoctorCard } from "@/components/doctors/DoctorCard";
import { DoctorFilters } from "@/components/doctors/DoctorFilters";
import { GridSkeleton } from "@/components/home/FeaturedSection";
import { apiGet } from "@/lib/api";
import { SPECIALIZATIONS } from "@/lib/home-data";

export const metadata = {
  title: "Find doctors",
  description:
    "Search admin-verified specialists by name, specialization, fee, experience, and patient rating.",
};

const PAGE_SIZE = 9;

function parseSort(sort) {
  const [sortBy, order] = String(sort ?? "").split("-");
  if (!["fee", "experience", "rating"].includes(sortBy)) return {};
  return { sortBy, order: order === "asc" ? "asc" : "desc" };
}

function pageHref(searchParams, page) {
  const next = new URLSearchParams();
  for (const key of ["search", "specialization", "sort"]) {
    if (searchParams[key]) next.set(key, searchParams[key]);
  }
  if (page > 1) next.set("page", String(page));
  const qs = next.toString();
  return qs ? `/find-doctors?${qs}` : "/find-doctors";
}

function FiltersFallback() {
  return (
    <div className="h-24 animate-pulse rounded-xl border border-border bg-secondary/60" aria-hidden="true" />
  );
}

async function Results({ searchParams }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);

  let doctors = [];
  let pagination = null;
  let failed = false;
  try {
    const res = await apiGet("/doctors", {
      search: sp.search,
      specialization: sp.specialization,
      page,
      limit: PAGE_SIZE,
      ...parseSort(sp.sort),
    });
    doctors = res.data ?? [];
    pagination = res.pagination;
  } catch {
    failed = true;
  }

  if (failed) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
        <p className="font-display text-lg font-semibold text-foreground">Doctors are unavailable</p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          The API did not respond. Start the backend and run{" "}
          <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-xs">npm run seed:demo</code>{" "}
          to load verified specialists.
        </p>
      </div>
    );
  }

  if (!doctors.length) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
        <SearchX className="mx-auto h-8 w-8 text-muted-foreground" />
        <p className="mt-3 font-display text-lg font-semibold text-foreground">No doctors match</p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          Try a different name or specialization, or clear the filters to see every verified doctor.
        </p>
        <Link
          href="/find-doctors"
          className="mt-5 inline-flex h-10 items-center rounded-full border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent"
        >
          Clear filters
        </Link>
      </div>
    );
  }

  const total = pagination?.total ?? doctors.length;
  const pages = pagination?.pages ?? 1;

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">{total}</span> verified{" "}
        {total === 1 ? "doctor" : "doctors"}
        {sp.specialization ? ` in ${sp.specialization}` : ""}
      </p>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {doctors.map((doctor, index) => (
          <DoctorCard key={doctor._id} doctor={doctor} index={index} />
        ))}
      </div>

      {pages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-between gap-3 pt-2">
          {page > 1 ? (
            <Link
              href={pageHref(sp, page - 1)}
              className="inline-flex h-10 items-center gap-1 rounded-full border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Link>
          ) : (
            <span />
          )}
          <p className="text-sm text-muted-foreground">
            Page {page} of {pages}
          </p>
          {page < pages ? (
            <Link
              href={pageHref(sp, page + 1)}
              className="inline-flex h-10 items-center gap-1 rounded-full border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}

export default function FindDoctorsPage({ searchParams }) {
  return (
    <>
      <section className="border-b border-border bg-card/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 md:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            {SPECIALIZATIONS.length} specializations · admin-verified profiles
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Find the right doctor
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Every profile is reviewed by our admin team before it goes live. Compare fees,
            experience, and real patient ratings, then book a slot that fits your day.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <Suspense fallback={<FiltersFallback />}>
          <DoctorFilters />
        </Suspense>
        <div className="mt-8">
          <Suspense fallback={<GridSkeleton count={6} />}>
            <Results searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
