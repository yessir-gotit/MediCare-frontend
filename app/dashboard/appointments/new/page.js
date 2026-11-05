"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, BadgeCheck, CalendarCheck, MapPin } from "lucide-react";
import { toast } from "sonner";
import { SlotFields } from "@/components/appointments/SlotFields";
import { ErrorState } from "@/components/dashboard/DataStates";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { FormAlert, TextField } from "@/components/forms/Field";
import { CheckoutPanel } from "@/components/payments/CheckoutPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { formatFee, initials, apiGet, apiRequest } from "@/lib/api";

function DoctorSummary({ doctor }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border bg-card p-5">
      <div className="flex min-w-0 items-center gap-3.5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-sm font-semibold text-primary">
          {initials(doctor.doctorName)}
        </span>
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 font-semibold text-foreground">
            <span className="truncate">{doctor.doctorName}</span>
            <BadgeCheck className="h-4 w-4 shrink-0 text-primary" aria-label="Admin-verified" />
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">{doctor.specialization}</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" aria-hidden="true" />
            <span className="truncate">{doctor.hospitalName}</span>
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="font-display text-lg font-semibold tabular-nums text-foreground">
          {formatFee(doctor.consultationFee)}
        </p>
        <p className="text-[11px] text-muted-foreground">consultation fee</p>
      </div>
    </div>
  );
}

function BookingForm() {
  const { token } = useAuth();
  const router = useRouter();
  const doctorId = useSearchParams().get("doctor");

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ date: "", time: "", symptoms: "" });
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(false);
  const [created, setCreated] = useState(null);

  const loadDoctor = useCallback(async () => {
    if (!doctorId) {
      setLoading(false);
      setError("Choose a doctor from the directory first.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await apiGet(`/doctors/${doctorId}`);
      setDoctor(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [doctorId]);

  useEffect(() => {
    loadDoctor();
  }, [loadDoctor]);

  const onSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.date) nextErrors.date = "Pick a date";
    if (!form.time) nextErrors.time = "Pick a slot";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setPending(true);
    try {
      const res = await apiRequest("/appointments", {
        method: "POST",
        token,
        body: {
          doctorId,
          appointmentDate: form.date,
          appointmentTime: form.time,
          symptoms: form.symptoms.trim() || undefined,
        },
      });
      setCreated(res.data);
      toast.success("Slot reserved — pay the fee to confirm it");
    } catch (err) {
      setErrors({ form: err.message });
      toast.error(err.message);
    } finally {
      setPending(false);
    }
  };

  if (loading) {
    return <div className="h-64 animate-pulse rounded-xl border border-border bg-secondary/60" aria-busy="true" />;
  }

  if (error) {
    return (
      <div className="space-y-5">
        <ErrorState message={error} onRetry={loadDoctor} />
        <Link href="/find-doctors" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to doctors
        </Link>
      </div>
    );
  }

  if (created) {
    return (
      <div className="space-y-5">
        <div className="rounded-xl border border-primary/25 bg-accent/50 px-5 py-4">
          <p className="flex items-center gap-2 font-semibold text-foreground">
            <CalendarCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            Slot reserved
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {doctor.doctorName} will see the request once payment clears. Unpaid requests stay
            pending and are released if you cancel.
          </p>
        </div>
        <CheckoutPanel
          appointment={{ ...created, doctorId: doctor }}
          token={token}
          onPaid={() => {
            toast.success("Appointment confirmed");
            router.replace("/dashboard/appointments");
          }}
        />
        <Link
          href="/dashboard/appointments"
          className="inline-block text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Pay later, go to my appointments
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <DoctorSummary doctor={doctor} />
      <div className="space-y-4 rounded-xl border border-border bg-card p-5">
        <FormAlert>{errors.form}</FormAlert>
        <SlotFields
          idPrefix="book"
          doctor={doctor}
          value={{ date: form.date, time: form.time }}
          errors={errors}
          onChange={({ date, time }) => {
            setForm((prev) => ({ ...prev, date, time }));
            setErrors({});
          }}
        />
        <TextField
          id="symptoms"
          label="What brings you in?"
          hint="optional"
          placeholder="Short description of your symptoms"
          value={form.symptoms}
          maxLength={1000}
          onChange={(event) => setForm((prev) => ({ ...prev, symptoms: event.target.value }))}
        />
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-70"
          >
            {pending ? "Reserving…" : "Request appointment"}
          </button>
          <p className="text-xs text-muted-foreground">
            Free until you pay. The fee is charged only after you pick a payment method.
          </p>
        </div>
      </div>
    </form>
  );
}

function FormSkeleton() {
  return <div className="h-64 animate-pulse rounded-xl border border-border bg-secondary/60" aria-busy="true" />;
}

export default function NewAppointmentPage() {
  return (
    <>
      <PageHeader
        title="Book an appointment"
        subtitle="Pick one of the doctor's open slots. Payment confirms the request."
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
      <Suspense fallback={<FormSkeleton />}>
        <BookingForm />
      </Suspense>
    </>
  );
}