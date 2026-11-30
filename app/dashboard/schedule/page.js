"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Plus, Save, X } from "lucide-react";
import { toast } from "sonner";
import { ErrorState } from "@/components/dashboard/DataStates";
import { PageHeader, SectionLabel } from "@/components/dashboard/PageHeader";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { TextField } from "@/components/forms/Field";
import { DocumentUpload } from "@/components/forms/DocumentUpload";
import { useAuth } from "@/components/providers/AuthProvider";
import { apiRequest } from "@/lib/api";
import { cn } from "@/lib/utils";

const DAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];

const EMPTY = {
  specialization: "",
  qualifications: "",
  experience: "",
  consultationFee: "",
  hospitalName: "",
  availableDays: [],
  availableSlots: [],
  licenseNumber: "",
  licenseDocumentUrl: "",
};

export default function SchedulePage() {
  const { token, user } = useAuth();
  const [existingId, setExistingId] = useState(null);
  const [verification, setVerification] = useState(null);
  const [verificationNote, setVerificationNote] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [slotDraft, setSlotDraft] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/doctors/me", { token });
      const doctor = res.data;
      setExistingId(doctor._id);
      setVerification(doctor.verificationStatus);
      setVerificationNote(doctor.verificationNote ?? "");
      setForm({
        specialization: doctor.specialization ?? "",
        qualifications: doctor.qualifications ?? "",
        experience: String(doctor.experience ?? ""),
        consultationFee: String(doctor.consultationFee ?? ""),
        hospitalName: doctor.hospitalName ?? "",
        availableDays: doctor.availableDays ?? [],
        availableSlots: doctor.availableSlots ?? [],
        licenseNumber: doctor.licenseNumber ?? "",
        licenseDocumentUrl: doctor.licenseDocumentUrl ?? "",
      });
    } catch (err) {
      if (err.status === 404) {
        setExistingId(null);
        setForm(EMPTY);
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const set = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const toggleDay = (day) => {
    setForm((prev) => ({
      ...prev,
      availableDays: prev.availableDays.includes(day)
        ? prev.availableDays.filter((d) => d !== day)
        : [...prev.availableDays, day],
    }));
    setErrors((prev) => ({ ...prev, availableDays: undefined }));
  };

  const addSlot = () => {
    const slot = slotDraft.replace(/\s+/g, " ").trim();
    if (!slot) return;
    if (form.availableSlots.includes(slot)) {
      toast.error("That slot is already listed");
      return;
    }
    setForm((prev) => ({ ...prev, availableSlots: [...prev.availableSlots, slot] }));
    setErrors((prev) => ({ ...prev, availableSlots: undefined }));
    setSlotDraft("");
  };

  const removeSlot = (slot) =>
    setForm((prev) => ({
      ...prev,
      availableSlots: prev.availableSlots.filter((s) => s !== slot),
    }));

  const onSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (form.specialization.trim().length < 2) nextErrors.specialization = "Enter your specialization";
    if (form.qualifications.trim().length < 2) nextErrors.qualifications = "Enter your qualifications";
    if (form.hospitalName.trim().length < 2) nextErrors.hospitalName = "Enter your hospital or clinic";
    if (form.experience === "" || Number(form.experience) < 0) nextErrors.experience = "Enter years of experience";
    if (form.consultationFee === "" || Number(form.consultationFee) < 0)
      nextErrors.consultationFee = "Enter the consultation fee";
    if (!form.availableDays.length) nextErrors.availableDays = "Pick at least one working day";
    if (!form.availableSlots.length) nextErrors.availableSlots = "Add at least one time slot";
    if (form.licenseNumber.trim().length < 3)
      nextErrors.licenseNumber = "Your license number is required for verification";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const body = {
      specialization: form.specialization.trim(),
      qualifications: form.qualifications.trim(),
      experience: Number(form.experience),
      consultationFee: Number(form.consultationFee),
      hospitalName: form.hospitalName.trim(),
      availableDays: DAYS.filter((day) => form.availableDays.includes(day)),
      availableSlots: form.availableSlots,
      licenseNumber: form.licenseNumber.trim(),
      licenseDocumentUrl: form.licenseDocumentUrl.trim() || undefined,
    };

    setPending(true);
    setError("");
    try {
      const res = existingId
        ? await apiRequest("/doctors/me", { method: "PATCH", token, body })
        : await apiRequest("/doctors", {
            method: "POST",
            token,
            body: { ...body, doctorName: user.name },
          });
      setExistingId(res.data._id);
      setVerification(res.data.verificationStatus);
      toast.success("Practice details saved");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Schedule"
        subtitle="Patients can only book the days and slots you list here. Changes apply to new bookings immediately."
        action={verification ? <StatusBadge value={verification} /> : null}
      />

      {error && (
        <div className="mb-6">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}

      {verification === "rejected" && (
        <div role="status" className="mb-6 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3.5">
          <p className="text-sm font-semibold text-destructive">Verification rejected</p>
          <p className="mt-1 text-sm leading-relaxed text-destructive/90">
            {verificationNote ||
              "An admin could not verify this profile. Check your license details and save again to return to the queue."}
          </p>
        </div>
      )}
      {verification === "pending" && (
        <div role="status" className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3.5">
          <p className="text-sm font-semibold text-amber-700">Waiting for admin review</p>
          <p className="mt-1 text-sm leading-relaxed text-amber-700/90">
            Patients cannot book you until your credentials are approved. Keep your license
            details current while you wait.
          </p>
        </div>
      )}

      {loading ? (
        <div className="h-96 animate-pulse rounded-xl border border-border bg-secondary/60" aria-busy="true" />
      ) : (
        <form onSubmit={onSubmit} className="space-y-7" noValidate>
          <section aria-labelledby="practice-heading">
            <h2 id="practice-heading" className="sr-only">
              Practice details
            </h2>
            <SectionLabel>Practice details</SectionLabel>
            <div className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2">
              <TextField
                id="specialization"
                label="Specialization"
                placeholder="Cardiology"
                value={form.specialization}
                error={errors.specialization}
                onChange={set("specialization")}
              />
              <TextField
                id="hospitalName"
                label="Hospital or clinic"
                value={form.hospitalName}
                error={errors.hospitalName}
                onChange={set("hospitalName")}
              />
              <TextField
                id="qualifications"
                label="Qualifications"
                placeholder="MBBS, FCPS"
                value={form.qualifications}
                error={errors.qualifications}
                onChange={set("qualifications")}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  id="experience"
                  label="Experience"
                  hint="years"
                  type="number"
                  min="0"
                  value={form.experience}
                  error={errors.experience}
                  onChange={set("experience")}
                />
                <TextField
                  id="consultationFee"
                  label="Fee"
                  hint="BDT"
                  type="number"
                  min="0"
                  value={form.consultationFee}
                  error={errors.consultationFee}
                  onChange={set("consultationFee")}
                />
              </div>
            </div>
          </section>

          <section aria-labelledby="credentials-heading">
            <h2 id="credentials-heading" className="sr-only">
              Verification credentials
            </h2>
            <SectionLabel>Verification credentials</SectionLabel>
            <div className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2">
              <TextField
                id="licenseNumber"
                label="Medical license number"
                hint="checked by admin"
                placeholder="BMDC-A-12345"
                value={form.licenseNumber}
                error={errors.licenseNumber}
                onChange={set("licenseNumber")}
              />
              <DocumentUpload
                id="licenseDocumentUrl"
                label="License document"
                hint="photo or PDF"
                value={form.licenseDocumentUrl}
                onChange={(url) => {
                  setForm((prev) => ({ ...prev, licenseDocumentUrl: url }));
                  setErrors((prev) => ({ ...prev, licenseDocumentUrl: undefined }));
                }}
                error={errors.licenseDocumentUrl}
              />
              <p className="text-xs leading-relaxed text-muted-foreground sm:col-span-2">
                Only admins can see this document. It never appears on your public profile.
              </p>
            </div>
          </section>

          <section aria-labelledby="days-heading">
            <h2 id="days-heading" className="sr-only">
              Working days
            </h2>
            <SectionLabel>Working days</SectionLabel>
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex flex-wrap gap-2">
                {DAYS.map((day) => {
                  const active = form.availableDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleDay(day)}
                      className={cn(
                        "h-10 min-w-14 rounded-full border px-4 text-sm font-semibold transition-colors",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-muted-foreground hover:border-primary/40 hover:bg-accent"
                      )}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
              {errors.availableDays && (
                <p className="mt-2.5 text-xs text-destructive">{errors.availableDays}</p>
              )}
            </div>
          </section>

          <section aria-labelledby="slots-heading">
            <h2 id="slots-heading" className="sr-only">
              Time slots
            </h2>
            <SectionLabel>Time slots</SectionLabel>
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <label htmlFor="slotDraft" className="sr-only">
                  New time slot
                </label>
                <input
                  id="slotDraft"
                  value={slotDraft}
                  placeholder="10:00 AM"
                  onChange={(event) => setSlotDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addSlot();
                    }
                  }}
                  className="h-10 w-40 rounded-lg border border-input bg-card px-3.5 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
                <button
                  type="button"
                  onClick={addSlot}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add slot
                </button>
              </div>

              <ul className="mt-4 flex flex-wrap gap-2">
                {form.availableSlots.map((slot) => (
                  <li
                    key={slot}
                    className="inline-flex items-center gap-1 rounded-full bg-secondary py-1 pl-3 pr-1.5 text-sm font-medium tabular-nums text-foreground"
                  >
                    {slot}
                    <button
                      type="button"
                      onClick={() => removeSlot(slot)}
                      className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-card hover:text-destructive"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="sr-only">Remove {slot}</span>
                    </button>
                  </li>
                ))}
                {!form.availableSlots.length && (
                  <li className="text-sm text-muted-foreground">
                    <CalendarDays className="mr-1.5 inline h-4 w-4" aria-hidden="true" />
                    No slots yet — add the times you see patients.
                  </li>
                )}
              </ul>
              {errors.availableSlots && (
                <p className="mt-2.5 text-xs text-destructive">{errors.availableSlots}</p>
              )}
            </div>
          </section>

          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-11 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {pending ? "Saving…" : "Save schedule"}
          </button>
        </form>
      )}
    </>
  );
}