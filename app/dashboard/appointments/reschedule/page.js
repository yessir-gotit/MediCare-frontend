"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { SlotFields } from "@/components/appointments/SlotFields";
import { ErrorState } from "@/components/dashboard/DataStates";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { FormAlert } from "@/components/forms/Field";
import { useAuth } from "@/components/providers/AuthProvider";
import { formatWhen, isOpenAppointment } from "@/lib/appointments";
import { apiGet, apiRequest } from "@/lib/api";

function RescheduleForm() {
  const id = useSearchParams().get("id");
  const { token } = useAuth();
  const router = useRouter();

  const [state, setState] = useState({ loading: true, error: "", appointment: null, doctor: null });
  const [form, setForm] = useState({ date: "", time: "" });
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(false);

  const load = useCallback(async () => {
    if (!token || !id) return;
    setState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const res = await apiRequest(`/appointments/${id}`, { token });
      const appt = res.data;
      const doctor = await apiGet(`/doctors/${appt.doctorId._id}`);
      setState({ loading: false, error: "", appointment: appt, doctor: doctor.data });
      // The current visit stays in the header; a new date/time starts blank so
      // an obsolete slot cannot be re-submitted unchanged.
      setForm({ date: "", time: "" });
    } catch (err) {
      setState({ loading: false, error: err.message, appointment: null, doctor: null });
    }
  }, [id, token]);

  useEffect(() => {
    load();
  }, [load]);

  const onSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.date) nextErrors.date = "Pick a date";
    if (!form.time) nextErrors.time = "Pick a slot";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setPending(true);
    try {
      await apiRequest(`/appointments/${id}/reschedule`, {
        method: "PATCH",
        token,
        body: { appointmentDate: form.date, appointmentTime: form.time },
      });
      toast.success("Appointment moved");
      router.replace("/dashboard/appointments");
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setPending(false);
    }
  };

  const { loading, error, appointment, doctor } = state;
  const open = appointment ? isOpenAppointment(appointment) : false;

  return (
    <>
      <PageHeader
        title="Reschedule appointment"
        subtitle={
          appointment
            ? `${appointment.doctorId?.doctorName ?? "Doctor"} · currently ${formatWhen(
                appointment.appointmentDate,
                appointment.appointmentTime
              )}`
            : "Pick a new slot for this visit."
        }
        action={
          <Link
            href="/dashboard/appointments"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Appointments
          </Link>
        }
      />

      {loading ? (
        <div className="h-56 animate-pulse rounded-xl border border-border bg-secondary/60" aria-busy="true" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !open ? (
        <div className="rounded-xl border border-border bg-card px-5 py-4 text-sm text-muted-foreground">
          This appointment is {appointment.appointmentStatus} and can no longer be moved.
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-border bg-card p-5" noValidate>
          <FormAlert>{errors.form}</FormAlert>
          <SlotFields
            idPrefix="move"
            doctor={doctor}
            value={form}
            errors={errors}
            onChange={(next) => {
              setForm(next);
              setErrors({});
            }}
          />
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-70"
            >
              {pending ? "Saving…" : "Move appointment"}
            </button>
            <p className="text-xs text-muted-foreground">
              The doctor&apos;s working days decide which slots are offered.
            </p>
          </div>
        </form>
      )}
    </>
  );
}

export default function ReschedulePage() {
  return (
    <Suspense
      fallback={
        <div className="h-56 animate-pulse rounded-xl border border-border bg-secondary/60" aria-busy="true" />
      }
    >
      <RescheduleForm />
    </Suspense>
  );
}
