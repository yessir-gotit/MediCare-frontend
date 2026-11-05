import Link from "next/link";
import { BadgeCheck, ChevronRight, MapPin, Star } from "lucide-react";
import { formatFee, initials } from "@/lib/api";
import { Reveal } from "@/components/home/Reveal";

export function DoctorCard({ doctor, index = 0 }) {
  const extraDays = Math.max(0, (doctor.availableDays?.length ?? 0) - 3);
  return (
    <Reveal delay={Math.min(index * 0.08, 0.24)} y={20} className="min-w-0">
      <Link
        href={`/doctors/${doctor._id}`}
        className="flex h-full flex-col gap-4 rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-sm font-semibold text-primary">
              {initials(doctor.doctorName)}
            </span>
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 font-semibold leading-snug text-foreground">
                <span className="truncate">{doctor.doctorName}</span>
                <BadgeCheck
                  className="h-4 w-4 shrink-0 text-primary"
                  aria-label="Admin-verified doctor"
                />
              </p>
              <p className="mt-0.5 truncate text-sm text-muted-foreground">
                {doctor.specialization}
              </p>
            </div>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-display text-lg font-semibold tabular-nums text-foreground">
              {formatFee(doctor.consultationFee)}
            </p>
            <p className="text-[11px] text-muted-foreground">per visit</p>
          </div>
        </div>

        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted-foreground">
          <li className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-primary" />
            <span className="max-w-44 truncate">{doctor.hospitalName}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <Star className="h-3.5 w-3.5 fill-primary text-primary" />
            {doctor.totalReviews > 0
              ? `${Number(doctor.avgRating).toFixed(1)} (${doctor.totalReviews})`
              : "New"}
          </li>
          <li>{doctor.experience} yrs experience</li>
        </ul>

        <div className="mt-auto flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1">
            {(doctor.availableDays ?? []).slice(0, 3).map((day) => (
              <span
                key={day}
                className="rounded-md border border-border px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground"
              >
                {day}
              </span>
            ))}
            {extraDays > 0 && (
              <span className="text-[11px] text-muted-foreground">+{extraDays} more</span>
            )}
          </div>
          <span className="flex shrink-0 items-center gap-0.5 text-sm font-medium text-primary">
            View profile
            <ChevronRight className="h-4 w-4" />
          </span>
        </div>
      </Link>
    </Reveal>
  );
}
