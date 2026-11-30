"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarPlus, CalendarX } from "lucide-react";
import { toast } from "sonner";
import { AppointmentTable } from "@/components/appointments/AppointmentTable";
import { PayDialog } from "@/components/payments/PayDialog";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/dashboard/DataStates";
import { PageHeader, SectionLabel } from "@/components/dashboard/PageHeader";
import { useAuth } from "@/components/providers/AuthProvider";
import { canPay, isOpenAppointment } from "@/lib/appointments";
import { apiRequest } from "@/lib/api";

const PAGE_LIMIT = 50;

export default function AppointmentsPage() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [reviewedIds, setReviewedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payingId, setPayingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const [res, reviews] = await Promise.all([
        apiRequest(`/appointments/mine?limit=${PAGE_LIMIT}`, { token }),
        apiRequest("/reviews/mine?limit=50", { token }),
      ]);
      setItems(res.data ?? []);
      setReviewedIds(new Set((reviews.data ?? []).map((review) => review.appointmentId)));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const { upcoming, history } = useMemo(() => {
    const open = items.filter(isOpenAppointment);
    const closed = items
      .filter((appt) => !isOpenAppointment(appt))
      .sort((a, b) => (a.appointmentDate < b.appointmentDate ? 1 : -1));
    return { upcoming: open, history: closed };
  }, [items]);

  const cancel = async (appt) => {
    const doctor = appt.doctorId?.doctorName ?? "this doctor";
    if (!window.confirm(`Cancel your visit with ${doctor}? The slot is released immediately.`)) return;
    setCancellingId(appt._id);
    try {
      await apiRequest(`/appointments/${appt._id}/cancel`, { method: "PATCH", token });
      toast.success("Appointment cancelled");
      setPayingId(null);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  const onPaid = async () => {
    setPayingId(null);
    await load();
  };

  const payingAppt = useMemo(
    () => items.find((appt) => appt._id === payingId) ?? null,
    [items, payingId]
  );
  const unpaidCount = useMemo(() => items.filter(canPay).length, [items]);

  const table = (rows) => (
    <AppointmentTable
      rows={rows}
      onPay={(id) => setPayingId(id)}
      onCancel={cancel}
      cancellingId={cancellingId}
      reviewedIds={reviewedIds}
    />
  );

  return (
    <>
      <PageHeader
        title="Appointments"
        subtitle="Book a slot, pay the consultation fee, and track every visit."
        action={
          <Link
            href="/find-doctors"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-strong"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            New appointment
          </Link>
        }
      />

      {!loading && unpaidCount > 0 ? (
        <div
          role="status"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/[0.07] px-4 py-3.5"
        >
          <p className="text-sm text-foreground">
            <span className="font-semibold">
              {unpaidCount === 1 ? "1 appointment" : `${unpaidCount} appointments`}
            </span>{" "}
            awaiting payment — complete checkout to confirm {unpaidCount === 1 ? "your slot" : "the slots"}.
          </p>
          <button
            type="button"
            onClick={() => {
              const first = items.find(canPay);
              if (first) setPayingId(first._id);
            }}
            className="inline-flex h-9 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-strong"
          >
            Pay now
          </button>
        </div>
      ) : null}

      {error && (
        <div className="mb-6">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}

      {loading ? (
        <div className="space-y-8">
          <TableSkeleton rows={2} />
          <TableSkeleton rows={3} />
        </div>
      ) : (
        <div className="space-y-9">
          <section aria-labelledby="upcoming-heading">
            <h2 id="upcoming-heading" className="sr-only">
              Upcoming appointments
            </h2>
            <SectionLabel>Upcoming · {upcoming.length}</SectionLabel>
            {upcoming.length ? (
              table(upcoming)
            ) : (
              <EmptyState
                icon={CalendarPlus}
                title="No upcoming visits"
                action={
                  <Link
                    href="/find-doctors"
                    className="inline-flex h-10 items-center rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent"
                  >
                    Find a doctor
                  </Link>
                }
              >
                Pick a verified specialist and book the next free slot.
              </EmptyState>
            )}
          </section>

          <section aria-labelledby="history-heading">
            <h2 id="history-heading" className="sr-only">
              Appointment history
            </h2>
            <SectionLabel>History · {history.length}</SectionLabel>
            {history.length ? (
              table(history)
            ) : (
              <EmptyState icon={CalendarX} title="Nothing here yet">
                Completed, cancelled, and rejected visits land here after the date passes.
              </EmptyState>
            )}
          </section>
        </div>
      )}

      <PayDialog
        appointment={payingAppt}
        token={token}
        onClose={() => setPayingId(null)}
        onPaid={onPaid}
      />
    </>
  );
}