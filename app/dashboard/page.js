"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  CalendarClock,
  CreditCard,
  FileText,
  ShieldCheck,
  Star,
  Stethoscope,
  User,
  Users,
} from "lucide-react";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { ErrorState } from "@/components/dashboard/DataStates";
import { useAuth } from "@/components/providers/AuthProvider";
import { apiRequest, formatFee, initials } from "@/lib/api";

const ROLE_COPY = {
  patient: {
    label: "Patient",
    blurb: "Book verified specialists, pay securely, and keep every prescription in one place.",
    action: { href: "/find-doctors", label: "Find doctors" },
    upcoming: [
      { icon: CalendarCheck, text: "Upcoming and past appointments" },
      { icon: CreditCard, text: "Payment history and receipts" },
      { icon: Star, text: "Reviews you left after a completed visit" },
    ],
  },
  admin: {
    label: "Admin",
    blurb:
      "Moderate accounts, approve doctors, and keep an eye on every appointment and payment on the platform.",
  },
};

function Greeting({ user, label, children }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 font-display text-lg font-semibold text-primary">
          {initials(user.name)}
        </span>
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
            Hello, {user.name}
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-accent-foreground">
              {label}
            </span>{" "}
            · {user.status === "suspended" ? "Account suspended" : "Account active"}
          </p>
        </div>
      </div>
      {children}
    </header>
  );
}

function StatCard({ href, icon: Icon, label, value, hint }) {
  return (
    <Link
      href={href}
      className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-accent/40"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
      </div>
      <p className="mt-3 font-display text-2xl font-semibold tabular-nums text-foreground">{value}</p>
      <p className="mt-0.5 text-sm text-muted-foreground">{label}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </Link>
  );
}

function DoctorOverview({ user }) {
  const { token } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const [profile, appts, rxs] = await Promise.all([
        apiRequest("/doctors/me", { token }).catch(() => null),
        apiRequest("/appointments/mine?limit=100", { token }),
        apiRequest("/prescriptions/mine?limit=50", { token }),
      ]);
      setDoctor(profile?.data ?? null);
      setAppointments(appts.data ?? []);
      setPrescriptions(rxs.data ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const count = (status) =>
    appointments.filter((appt) => appt.appointmentStatus === status).length;

  return (
    <div className="space-y-8">
      <Greeting user={user} label="Doctor">
        <Link
          href="/dashboard/profile"
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent"
        >
          <User className="h-4 w-4" aria-hidden="true" />
          Edit profile
        </Link>
      </Greeting>

      {error && <ErrorState message={error} onRetry={load} />}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl border border-border bg-secondary/60" />
          ))}
        </div>
      ) : (
        <>
          {doctor && doctor.verificationStatus !== "verified" ? (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3.5"
            >
              <p className="text-sm text-amber-800">
                {doctor.verificationStatus === "rejected"
                  ? "Your profile was rejected. Update your practice details and wait for the admin review."
                  : "Your profile is pending admin verification, so patients cannot find you yet."}
              </p>
              <Link
                href="/dashboard/schedule"
                className="rounded-full border border-amber-500/40 px-3.5 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-500/10"
              >
                Review practice details
              </Link>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard href="/dashboard/requests" icon={CalendarClock} label="Requests to answer" value={count("pending")} />
            <StatCard href="/dashboard/requests" icon={CalendarCheck} label="Accepted visits" value={count("accepted")} />
            <StatCard href="/dashboard/requests" icon={ShieldCheck} label="Completed visits" value={count("completed")} />
            <StatCard href="/dashboard/prescriptions" icon={FileText} label="Prescriptions issued" value={prescriptions.length} />
          </div>

          {doctor ? (
            <section className="rounded-xl border border-border bg-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-lg font-semibold text-foreground">
                    {doctor.doctorName}
                  </p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {doctor.specialization} · {doctor.hospitalName}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge value={doctor.verificationStatus} />
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {formatFee(doctor.consultationFee)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                    <Star className="h-3 w-3 fill-primary text-primary" aria-hidden="true" />
                    {doctor.totalReviews
                      ? `${Number(doctor.avgRating).toFixed(1)} · ${doctor.totalReviews}`
                      : "No reviews yet"}
                  </span>
                </div>
              </div>
              <dl className="mt-5 grid gap-4 border-t border-border pt-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Working days
                  </dt>
                  <dd className="mt-1 text-foreground">
                    {doctor.availableDays?.length ? doctor.availableDays.join(" · ") : "Not set yet"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Time slots
                  </dt>
                  <dd className="mt-1 text-foreground">
                    {doctor.availableSlots?.length ? doctor.availableSlots.join(" · ") : "Not set yet"}
                  </dd>
                </div>
              </dl>
            </section>
          ) : (
            <section className="rounded-xl border border-dashed border-border bg-card p-6">
              <p className="font-display text-base font-semibold text-foreground">
                Finish your doctor profile
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Add your specialization, fee, and weekly schedule so patients can book you.
              </p>
              <Link
                href="/dashboard/schedule"
                className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
              >
                Set up schedule
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function AdminOverview({ user }) {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/stats/admin", { token });
      setStats(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-8">
      <Greeting user={user} label="Admin">
        <Link
          href="/dashboard/profile"
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent"
        >
          <User className="h-4 w-4" aria-hidden="true" />
          Edit profile
        </Link>
      </Greeting>

      {error && <ErrorState message={error} onRetry={load} />}

      {loading || !stats ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl border border-border bg-secondary/60" />
          ))}
        </div>
      ) : (
        <>
          {stats.pendingDoctors > 0 ? (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3.5"
            >
              <p className="flex items-center gap-2 text-sm text-amber-800">
                <StatusBadge value="pending" />
                {stats.pendingDoctors} doctor profile{stats.pendingDoctors === 1 ? " is" : "s are"}{" "}
                waiting for verification.
              </p>
              <Link
                href="/dashboard/doctors"
                className="rounded-full border border-amber-500/40 px-3.5 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-500/10"
              >
                Open verification queue
              </Link>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              href="/dashboard/users"
              icon={Users}
              label="Accounts"
              value={stats.totalUsers}
              hint={`${stats.totalPatients} patient${stats.totalPatients === 1 ? "" : "s"}`}
            />
            <StatCard
              href="/dashboard/doctors"
              icon={Stethoscope}
              label="Doctors"
              value={stats.totalDoctors}
              hint={`${stats.verifiedDoctors} verified · ${stats.pendingDoctors} pending`}
            />
            <StatCard
              href="/dashboard/all-appointments"
              icon={CalendarCheck}
              label="Appointments"
              value={stats.totalAppointments}
              hint={`${stats.pendingAppointments} awaiting a doctor`}
            />
            <StatCard
              href="/dashboard/payment-management"
              icon={CreditCard}
              label="Revenue collected"
              value={formatFee(stats.totalRevenue)}
              hint={`${stats.totalReviews} review${stats.totalReviews === 1 ? "" : "s"}`}
            />
          </div>

          <section className="rounded-xl border border-border bg-card p-6">
            <p className="font-display text-lg font-semibold text-foreground">Platform activity</p>
            <dl className="mt-4 grid gap-4 border-t border-border pt-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Pending", stats.pendingAppointments],
                ["Accepted", stats.acceptedAppointments],
                ["Completed", stats.completedAppointments],
                ["Cancelled or rejected", stats.rejectedAppointments + stats.cancelledAppointments],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    {label}
                  </dt>
                  <dd className="mt-1 font-display text-xl font-semibold tabular-nums text-foreground">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <Link
              href="/dashboard/analytics"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-strong"
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              Open analytics
            </Link>
          </section>
        </>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();

  if (user.role === "doctor") return <DoctorOverview user={user} />;
  if (user.role === "admin") return <AdminOverview user={user} />;

  const copy = ROLE_COPY[user.role] ?? ROLE_COPY.patient;

  return (
    <div className="space-y-8">
      <Greeting user={user} label={copy.label}>
        <Link
          href="/dashboard/profile"
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent"
        >
          <User className="h-4 w-4" aria-hidden="true" />
          Edit profile
        </Link>
      </Greeting>

      <section className="rounded-xl border border-border bg-card p-6">
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{copy.blurb}</p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-3">
          {copy.upcoming.map(({ icon: Icon, text }) => (
            <li
              key={text}
              className="flex items-start gap-2 rounded-lg border border-dashed border-border px-3 py-2.5 text-sm text-muted-foreground"
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              {text}
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-3">
        {copy.action ? (
          <Link
            href={copy.action.href}
            className="inline-flex h-11 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-strong"
          >
            {copy.action.label}
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}