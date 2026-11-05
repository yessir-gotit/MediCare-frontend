import { Suspense, cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Award,
  BadgeCheck,
  CalendarDays,
  ChevronLeft,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
  Stethoscope,
} from "lucide-react";
import { BookCta } from "@/components/doctors/BookCta";
import { apiGet, formatDate, formatFee, initials } from "@/lib/api";

// The navbar reads usePathname, which cannot resolve for an unknown dynamic
// param, so this route blocks prerendering instead of streaming a shell.
export const instant = false;

const loadDoctor = cache(async (id) => {
  try {
    const res = await apiGet(`/doctors/${id}`);
    return res.data ?? null;
  } catch {
    return null;
  }
});

export async function generateMetadata({ params }) {
  const { id } = await params;
  const doctor = await loadDoctor(id);
  if (!doctor) return { title: "Doctor not found" };
  return {
    title: `${doctor.doctorName} — ${doctor.specialization}`,
    description: `Book ${doctor.doctorName} (${doctor.specialization}) at ${doctor.hospitalName}. Verified profile, transparent fee, secure Stripe payment.`,
  };
}

function Stars({ rating }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={
            n <= Math.round(rating)
              ? "h-3.5 w-3.5 fill-primary text-primary"
              : "h-3.5 w-3.5 text-border"
          }
        />
      ))}
    </span>
  );
}

async function Reviews({ doctorId }) {
  let reviews = [];
  try {
    const res = await apiGet(`/reviews/doctor/${doctorId}`, { limit: 6 });
    reviews = res.data ?? [];
  } catch {
    reviews = [];
  }

  if (!reviews.length) {
    return (
      <p className="rounded-xl border border-dashed border-border bg-card px-5 py-8 text-center text-sm text-muted-foreground">
        No patient reviews yet. Reviews open up after a completed, paid visit.
      </p>
    );
  }

  return (
    <ul className="space-y-4">
      {reviews.map((review) => (
        <li key={review._id} className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                {initials(review.patientId?.name ?? "Patient")}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {review.patientId?.name ?? "Verified patient"}
                </p>
                <p className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</p>
              </div>
            </div>
            <Stars rating={review.rating} />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{review.reviewText}</p>
        </li>
      ))}
    </ul>
  );
}

export default async function DoctorPage({ params }) {
  const { id } = await params;
  const doctor = await loadDoctor(id);
  if (!doctor) notFound();

  return (
    <>
      <section className="border-b border-border bg-card/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 md:py-10">
          <Link
            href="/find-doctors"
            className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
            All doctors
          </Link>

          <div className="mt-5 flex flex-wrap items-start justify-between gap-6">
            <div className="flex min-w-0 items-start gap-4">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-xl font-semibold text-primary sm:h-20 sm:w-20 sm:text-2xl">
                {initials(doctor.doctorName)}
              </span>
              <div className="min-w-0">
                <h1 className="flex flex-wrap items-center gap-2 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {doctor.doctorName}
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-accent-foreground">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Verified
                  </span>
                </h1>
                <p className="mt-1 text-sm font-medium text-primary">{doctor.specialization}</p>
                <ul className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                  <li className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-primary" />
                    {doctor.hospitalName}
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-primary" />
                    {doctor.experience} yrs experience
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Star className="h-4 w-4 fill-primary text-primary" />
                    {doctor.totalReviews > 0
                      ? `${Number(doctor.avgRating).toFixed(1)} · ${doctor.totalReviews} reviews`
                      : "New on MediCare"}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-8">
            <div className="rounded-xl border border-border bg-card p-6">
              <h2 className="font-display text-lg font-semibold text-foreground">About</h2>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Qualifications
                  </dt>
                  <dd className="mt-1 text-sm text-foreground">{doctor.qualifications}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Hospital
                  </dt>
                  <dd className="mt-1 text-sm text-foreground">{doctor.hospitalName}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Experience
                  </dt>
                  <dd className="mt-1 text-sm text-foreground">{doctor.experience} years</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Specialization
                  </dt>
                  <dd className="mt-1 text-sm text-foreground">{doctor.specialization}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-xl border border-border bg-card p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-foreground">
                <CalendarDays className="h-4 w-4 text-primary" />
                Availability
              </h2>
              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Days
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(doctor.availableDays ?? []).length ? (
                      doctor.availableDays.map((day) => (
                        <span
                          key={day}
                          className="rounded-md border border-border px-2 py-1 text-xs font-medium text-foreground"
                        >
                          {day}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">Schedule not published yet.</span>
                    )}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Slots
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(doctor.availableSlots ?? []).length ? (
                      doctor.availableSlots.map((slot) => (
                        <span
                          key={slot}
                          className="flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground"
                        >
                          <Clock className="h-3 w-3" />
                          {slot}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">Slots not published yet.</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="font-display text-lg font-semibold text-foreground">Patient reviews</h2>
              <div className="mt-4">
                <Suspense fallback={<div className="h-32 animate-pulse rounded-xl border border-border bg-secondary/60" />}>
                  <Reviews doctorId={doctor._id} />
                </Suspense>
              </div>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Consultation fee
                </p>
                <p className="mt-1 font-display text-3xl font-semibold tabular-nums text-foreground">
                  {formatFee(doctor.consultationFee)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Charged once, after you confirm the slot. Paid securely with Stripe.
                </p>
              </div>

              <BookCta doctorId={doctor._id} />

              <ul className="space-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  Credentials reviewed by the MediCare admin team.
                </li>
                <li className="flex items-start gap-2">
                  <Stethoscope className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  Prescription issued digitally after the visit.
                </li>
                <li className="flex items-start gap-2">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  Free cancellation before the slot starts.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
