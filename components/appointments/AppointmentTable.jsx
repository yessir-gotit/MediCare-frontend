"use client";

import { Fragment } from "react";
import Link from "next/link";
import { Clock } from "lucide-react";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { CheckoutPanel } from "@/components/payments/CheckoutPanel";
import { canPay, canReview, formatWhen, isOpenAppointment } from "@/lib/appointments";
import { formatFee, initials } from "@/lib/api";

const LINK =
  "inline-flex min-h-6 items-center text-sm font-semibold text-primary transition-colors hover:text-primary-strong hover:underline";
const MUTED =
  "inline-flex min-h-6 items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";

export function AppointmentTable({ rows, token, payingId, onPay, onPaid, onCancel, cancellingId, reviewedIds }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[36rem] border-collapse text-sm">
        <thead>
          <tr className="border-b border-border text-left text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
            <th scope="col" className="px-4 py-2.5 font-semibold">When</th>
            <th scope="col" className="px-4 py-2.5 font-semibold">Doctor</th>
            <th scope="col" className="px-4 py-2.5 font-semibold">Fee</th>
            <th scope="col" className="px-4 py-2.5 font-semibold">Status</th>
            <th scope="col" className="px-4 py-2.5 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((appt) => {
            const doctor = appt.doctorId ?? {};
            const open = isOpenAppointment(appt);
            return (
              <Fragment key={appt._id}>
                <tr className="border-b border-border/70 last:border-0 align-middle hover:bg-secondary/40">
                  <td className="whitespace-nowrap px-4 py-3.5 font-medium tabular-nums text-foreground">
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                      {formatWhen(appt.appointmentDate, appt.appointmentTime)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-[11px] font-semibold text-primary">
                        {initials(doctor.doctorName)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          {doctor.doctorName ?? "Doctor unavailable"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">{doctor.specialization}</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-foreground">
                    {formatFee(doctor.consultationFee)}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge value={appt.appointmentStatus} />
                      {open && appt.paymentStatus !== "paid" && <StatusBadge value={appt.paymentStatus} />}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <div className="flex items-center justify-end gap-3">
                      {canPay(appt) ? (
                        <button
                          type="button"
                          onClick={() => onPay(appt._id)}
                          className="rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-strong"
                        >
                          {payingId === appt._id ? "Paying…" : "Pay now"}
                        </button>
                      ) : null}
                      {open ? (
                        <>
                          <Link href={`/dashboard/appointments/reschedule?id=${appt._id}`} className={LINK}>
                            Reschedule
                          </Link>
                          <button
                            type="button"
                            onClick={() => onCancel(appt)}
                            disabled={cancellingId === appt._id}
                            className={MUTED + " disabled:opacity-60"}
                          >
                            {cancellingId === appt._id ? "Cancelling…" : "Cancel"}
                          </button>
                        </>
                      ) : null}
                      {canReview(appt) && !reviewedIds?.has(appt._id) ? (
                        <Link href={`/dashboard/reviews?appointment=${appt._id}`} className={LINK}>
                          Leave review
                        </Link>
                      ) : null}
                      {!open && !(canReview(appt) && !reviewedIds?.has(appt._id)) ? (
                        <Link href={`/doctors/${doctor._id ?? ""}`} className={MUTED}>
                          View doctor
                        </Link>
                      ) : null}
                    </div>
                  </td>
                </tr>
                {payingId === appt._id && canPay(appt) ? (
                  <tr className="border-b border-border/70 bg-secondary/30 last:border-0">
                    <td colSpan={5} className="px-4 py-4">
                      <CheckoutPanel appointment={appt} token={token} onPaid={onPaid} />
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}