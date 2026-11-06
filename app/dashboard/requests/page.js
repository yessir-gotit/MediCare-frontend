"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarClock, Check, Clock, FileText, X } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/dashboard/DataStates";
import { PageHeader, SectionLabel } from "@/components/dashboard/PageHeader";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { useAuth } from "@/components/providers/AuthProvider";
import { formatWhen } from "@/lib/appointments";
import { apiRequest, formatFee, initials } from "@/lib/api";

const BTN =
  "inline-flex min-h-6 items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

function PatientCell({ patient }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-[11px] font-semibold text-primary">
        {initials(patient.name)}
      </span>
      <div className="min-w-0">
        <p className="truncate font-medium text-foreground">{patient.name ?? "Patient"}</p>
        <p className="truncate text-xs text-muted-foreground">{patient.email}</p>
      </div>
    </div>
  );
}

function RequestCard({ appt, busy, onAction }) {
  const patient = appt.patientId ?? {};
  const pending = appt.appointmentStatus === "pending";

  return (
    <li className="rounded-xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PatientCell patient={patient} />
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge value={appt.appointmentStatus} />
          <StatusBadge value={appt.paymentStatus} />
        </div>
      </div>

      <dl className="mt-3.5 grid gap-2 text-sm sm:grid-cols-2">
        <div className="flex items-start gap-2">
          <dt className="sr-only">When</dt>
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <dd className="font-medium tabular-nums text-foreground">
            {formatWhen(appt.appointmentDate, appt.appointmentTime)}
          </dd>
        </div>
        <div className="flex items-start gap-2">
          <dt className="sr-only">Fee</dt>
          <dd className="text-muted-foreground">{formatFee(appt.doctorId?.consultationFee)}</dd>
        </div>
        {appt.symptoms ? (
          <div className="sm:col-span-2">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Symptoms
            </dt>
            <dd className="mt-0.5 leading-relaxed text-muted-foreground">{appt.symptoms}</dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3.5">
        {pending ? (
          <button
            type="button"
            onClick={() => onAction(appt, "accept")}
            disabled={busy}
            className={`${BTN} bg-primary text-primary-foreground hover:bg-primary-strong`}
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            {busy ? "Saving…" : "Accept"}
          </button>
        ) : null}
        {appt.appointmentStatus === "accepted" ? (
          <>
            <button
              type="button"
              onClick={() => onAction(appt, "complete")}
              disabled={busy}
              className={`${BTN} bg-primary text-primary-foreground hover:bg-primary-strong`}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {busy ? "Saving…" : "Mark completed"}
            </button>
            <Link
              href={`/dashboard/prescriptions?appointment=${appt._id}`}
              className={`${BTN} border border-border text-foreground hover:border-primary/40 hover:bg-accent`}
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              Prescription
            </Link>
          </>
        ) : null}
        <button
          type="button"
          onClick={() => onAction(appt, pending ? "reject" : "cancel")}
          disabled={busy}
          className={`${BTN} text-muted-foreground hover:bg-secondary hover:text-foreground`}
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          {pending ? "Reject" : "Cancel visit"}
        </button>
      </div>
    </li>
  );
}

export default function RequestsPage() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/appointments/mine?limit=100", { token });
      setItems(res.data ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const { pending, accepted } = useMemo(
    () => ({
      pending: items.filter((appt) => appt.appointmentStatus === "pending"),
      accepted: items.filter((appt) => appt.appointmentStatus === "accepted"),
    }),
    [items]
  );

  const onAction = async (appt, action) => {
    const when = formatWhen(appt.appointmentDate, appt.appointmentTime);
    if (action === "reject" && !window.confirm(`Reject the request from ${appt.patientId?.name ?? "this patient"}?`)) return;
    if (action === "cancel" && !window.confirm(`Cancel the visit on ${when}? The slot is released.`)) return;

    setBusyId(appt._id);
    try {
      await apiRequest(`/appointments/${appt._id}/${action}`, { method: "PATCH", token });
      toast.success(
        { accept: "Request accepted", reject: "Request rejected", complete: "Visit completed", cancel: "Visit cancelled" }[action]
      );
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const list = (rows) => (
    <ul className="space-y-3">
      {rows.map((appt) => (
        <RequestCard key={appt._id} appt={appt} busy={busyId === appt._id} onAction={onAction} />
      ))}
    </ul>
  );

  return (
    <>
      <PageHeader
        title="Requests"
        subtitle="Accept a pending booking, complete the visit after the consultation, and issue the prescription."
      />

      {error && (
        <div className="mb-6">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}

      {loading ? (
        <div className="space-y-8">
          <TableSkeleton rows={2} columns={4} />
          <TableSkeleton rows={2} columns={4} />
        </div>
      ) : (
        <div className="space-y-9">
          <section aria-labelledby="waiting-heading">
            <h2 id="waiting-heading" className="sr-only">
              Requests waiting on you
            </h2>
            <SectionLabel>Waiting on you · {pending.length}</SectionLabel>
            {pending.length ? (
              list(pending)
            ) : (
              <EmptyState icon={CalendarClock} title="No new requests">
                New bookings appear here as soon as a patient pays for a slot.
              </EmptyState>
            )}
          </section>

          <section aria-labelledby="confirmed-heading">
            <h2 id="confirmed-heading" className="sr-only">
              Confirmed visits
            </h2>
            <SectionLabel>Confirmed · {accepted.length}</SectionLabel>
            {accepted.length ? (
              list(accepted)
            ) : (
              <EmptyState icon={Check} title="Nothing confirmed">
                Accept a request and it moves here until you mark the visit completed.
              </EmptyState>
            )}
          </section>
        </div>
      )}
    </>
  );
}