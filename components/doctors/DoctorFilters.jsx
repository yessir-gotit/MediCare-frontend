"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { SPECIALIZATIONS } from "@/lib/home-data";

const SORTS = [
  { value: "", label: "Recommended" },
  { value: "rating-desc", label: "Highest rated" },
  { value: "experience-desc", label: "Most experienced" },
  { value: "fee-asc", label: "Lowest fee first" },
  { value: "fee-desc", label: "Highest fee first" },
];

const CONTROL =
  "h-11 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground shadow-sm transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30";

function nextHref(pathname, params, updates) {
  const next = new URLSearchParams(params.toString());
  for (const [key, value] of Object.entries(updates)) {
    if (value) next.set(key, value);
    else next.delete(key);
  }
  next.delete("page");
  const qs = next.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

export function DoctorFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") ?? "");
  const lastPushed = useRef(params.get("search") ?? "");

  const apply = (updates) => router.replace(nextHref(pathname, params, updates), { scroll: false });

  // Debounced search keeps the URL shareable without a request per keystroke.
  useEffect(() => {
    if (search === lastPushed.current) return;
    const timer = setTimeout(() => {
      lastPushed.current = search;
      router.replace(nextHref(pathname, params, { search }), { scroll: false });
    }, 350);
    return () => clearTimeout(timer);
  }, [search, params, pathname, router]);

  const specialization = params.get("specialization") ?? "";
  const sort = params.get("sort") ?? "";
  const hasFilters = Boolean(search || specialization || sort);

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <div className="grid gap-3 md:grid-cols-[1.6fr_1fr_1fr]">
        <div className="relative">
          <label htmlFor="doctor-search" className="sr-only">
            Search doctors by name or specialization
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="doctor-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or specialization"
            className={`${CONTROL} pl-9`}
          />
        </div>

        <div>
          <label htmlFor="doctor-specialization" className="sr-only">
            Specialization
          </label>
          <select
            id="doctor-specialization"
            value={specialization}
            onChange={(event) => apply({ specialization: event.target.value })}
            className={CONTROL}
          >
            <option value="">All specializations</option>
            {SPECIALIZATIONS.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="doctor-sort" className="sr-only">
            Sort doctors
          </label>
          <select
            id="doctor-sort"
            value={sort}
            onChange={(event) => apply({ sort: event.target.value })}
            className={CONTROL}
          >
            {SORTS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={() => {
            setSearch("");
            lastPushed.current = "";
            router.replace(pathname, { scroll: false });
          }}
          className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
          Clear filters
        </button>
      )}
    </div>
  );
}
