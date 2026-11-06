"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarCheck } from "lucide-react";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/dashboard/DataStates";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Pagination } from "@/components/dashboard/Pagination";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { useAuth } from "@/components/providers/AuthProvider";
import { formatWhen } from "@/lib/appointments";
import { apiRequest, formatFee, initials } from "@/lib/api";
import { withParams } from "@/lib/utils";

const CONTROL =
  "h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground shadow-sm transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30";

const STATUSES = ["pending", "accepted", "completed", "rejected", "cancelled"];

function Person({ name, detail }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-[11px] font-semibold text-primary">
        {initials(name)}
      </span>
      <div className="min-w-0">
        <p className="truncate font-medium text-foreground">{name ?? "Unknown"}</p>
        <p className="truncate text-xs text-muted-foreground">{detail}</p>
      </div>
    </div>
  );
}

function AppointmentRow({ appt }) {
  const patient = appt.patientId ?? {};
  const doctor = appt.doctorId ?? {};
  return (
    <>
      <td className="whitespace-nowrap px-4 py-3.5 font-medium tabular-nums text-foreground">
        {formatWhen(appt.appointmentDate, appt.appointmentTime)}
      </td>
      <td className="px-4 py-3.5">
        <Person name={patient.name} detail={patient.email} />
      </td>
      <td className="px-4 py-3.5">
        <Person name={doctor.doctorName ?? "Doctor unavailable"} detail={doctor.specialization} />
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-foreground">
        {formatFee(doctor.consultationFee)}
      </td>
      <td className="px-4 py-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge value={appt.appointmentStatus} />
          <StatusBadge value={appt.paymentStatus} />
        </div>
      </td>
    </>
  );
}

function AppointmentsPanel() {
  const { token } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const page = Math.max(1, Number(params.get("page")) || 1);
  const status = params.get("status") ?? "";
  const date = params.get("date") ?? "";

  const apply = (updates) =>
    router.replace(withParams(pathname, params, updates), { scroll: false });

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/appointments", {
        token,
        params: { page, limit: 20, status: params.get("status"), date: params.get("date") },
      });
      setRows(res.data ?? []);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, page, params]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <PageHeader
        title="Appointments"
        subtitle="Every booking on the platform, newest first. Filter by status or pick a day to audit a clinic."
      />

      <div className="mb-5 rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="appt-status" className="sr-only">
              Status
            </label>
            <select
              id="appt-status"
              value={status}
              onChange={(event) => apply({ status: event.target.value, page: "" })}
              className={CONTROL}
            >
              <option value="">All statuses</option>
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item[0].toUpperCase() + item.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="appt-date" className="sr-only">
              Appointment date
            </label>
            <input
              id="appt-date"
              type="date"
              value={date}
              onChange={(event) => apply({ date: event.target.value, page: "" })}
              className={CONTROL}
            />
          </div>
        </div>
        {(status || date) && (
          <button
            type="button"
            onClick={() => router.replace(pathname, { scroll: false })}
            className="mt-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Clear filters
          </button>
        )}
      </div>

      {error && (
        <div className="mb-5">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={5} />
      ) : rows.length ? (
        <>
          {/* Table on desktop, cards below md so status stays reachable. */}
          <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
            <table className="w-full min-w-[44rem] border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                  <th scope="col" className="px-4 py-2.5 font-semibold">When</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Patient</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Doctor</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Fee</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((appt) => (
                  <tr
                    key={appt._id}
                    className="border-b border-border/70 align-middle last:border-0 hover:bg-secondary/40"
                  >
                    <AppointmentRow appt={appt} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-2.5 md:hidden">
            {rows.map((appt) => {
              const patient = appt.patientId ?? {};
              const doctor = appt.doctorId ?? {};
              return (
                <li key={appt._id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold tabular-nums text-foreground">
                      {formatWhen(appt.appointmentDate, appt.appointmentTime)}
                    </p>
                    <p className="shrink-0 text-sm tabular-nums text-muted-foreground">
                      {formatFee(doctor.consultationFee)}
                    </p>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    <Person name={patient.name} detail={patient.email} />
                    <Person
                      name={doctor.doctorName ?? "Doctor unavailable"}
                      detail={doctor.specialization}
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border/70 pt-3">
                    <StatusBadge value={appt.appointmentStatus} />
                    <StatusBadge value={appt.paymentStatus} />
                  </div>
                </li>
              );
            })}
          </ul>

          <Pagination
            page={page}
            pages={pagination?.pages ?? 1}
            onChange={(next) => apply({ page: String(next) })}
          />
        </>
      ) : (
        <EmptyState icon={CalendarCheck} title="No appointments match" action={<Link href="/dashboard/all-appointments" className="inline-flex h-10 items-center rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent">Clear filters</Link>}>
          Try another status or pick a different date.
        </EmptyState>
      )}
    </>
  );
}

export default function AllAppointmentsPage() {
  return (
    <ProtectedRoute roles={["admin"]}>
      <Suspense fallback={<TableSkeleton rows={5} />}>
        <AppointmentsPanel />
      </Suspense>
    </ProtectedRoute>
  );
}