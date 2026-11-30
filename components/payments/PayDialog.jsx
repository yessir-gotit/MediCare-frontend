"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { CheckoutPanel } from "@/components/payments/CheckoutPanel";
import { formatFee, initials } from "@/lib/api";
import { formatWhen } from "@/lib/appointments";

// Focused payment dialog for an unpaid appointment. Mounts the shared
// CheckoutPanel inside a modal so the card form is never squeezed into a
// table row. Escape, backdrop click, and the close button all dismiss it.
export function PayDialog({ appointment, token, onClose, onPaid }) {
  useEffect(() => {
    if (!appointment) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [appointment, onClose]);

  if (!appointment) return null;

  const doctor = appointment.doctorId ?? {};

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pay-dialog-title"
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6"
    >
      <button
        type="button"
        aria-label="Close payment dialog"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-foreground/45 backdrop-blur-[2px]"
      />
      <div className="relative z-10 max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-2xl border border-border bg-card p-5 shadow-xl sm:rounded-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
              Complete payment
            </p>
            <h2 id="pay-dialog-title" className="mt-1 font-display text-xl font-semibold text-foreground">
              Confirm your slot
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-border bg-secondary/40 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-xs font-semibold text-primary">
                {initials(doctor.doctorName)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {doctor.doctorName ?? "Doctor unavailable"}
                </p>
                <p className="truncate text-xs text-muted-foreground">{doctor.specialization}</p>
              </div>
            </div>
            <p className="shrink-0 text-lg font-semibold tabular-nums text-foreground">
              {formatFee(doctor.consultationFee)}
            </p>
          </div>
          <p className="mt-2.5 border-t border-border/70 pt-2.5 text-xs font-medium tabular-nums text-muted-foreground">
            {formatWhen(appointment.appointmentDate, appointment.appointmentTime)}
          </p>
        </div>

        <div className="mt-5">
          <CheckoutPanel appointment={appointment} token={token} onPaid={onPaid} />
        </div>
      </div>
    </div>
  );
}
