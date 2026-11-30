"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FileText, Pencil, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, ErrorState } from "@/components/dashboard/DataStates";
import { PageHeader, SectionLabel } from "@/components/dashboard/PageHeader";
import { FormAlert, SelectField, TextField } from "@/components/forms/Field";
import { PatientPrescriptions } from "@/components/prescriptions/PatientPrescriptions";
import { useAuth } from "@/components/providers/AuthProvider";
import { formatWhen } from "@/lib/appointments";
import { apiRequest, formatDate } from "@/lib/api";

const EMPTY_MED = { name: "", dosage: "", frequency: "", duration: "" };

function MedicationRows({ idPrefix, medications, onChange }) {
  const update = (index, key, value) =>
    onChange(medications.map((med, i) => (i === index ? { ...med, [key]: value } : med)));

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium text-foreground">Medications</legend>
      {medications.map((med, index) => (
        <div key={index} className="grid gap-2.5 rounded-lg border border-border p-3 sm:grid-cols-4">
          <TextField
            id={`${idPrefix}-name-${index}`}
            label="Medicine"
            value={med.name}
            onChange={(event) => update(index, "name", event.target.value)}
          />
          <TextField
            id={`${idPrefix}-dosage-${index}`}
            label="Dosage"
            placeholder="500 mg"
            value={med.dosage}
            onChange={(event) => update(index, "dosage", event.target.value)}
          />
          <TextField
            id={`${idPrefix}-frequency-${index}`}
            label="Frequency"
            placeholder="2x daily"
            value={med.frequency}
            onChange={(event) => update(index, "frequency", event.target.value)}
          />
          <div className="flex items-end gap-2">
            <TextField
              id={`${idPrefix}-duration-${index}`}
              label="Duration"
              placeholder="7 days"
              className="flex-1"
              value={med.duration}
              onChange={(event) => update(index, "duration", event.target.value)}
            />
            {medications.length > 1 && (
              <button
                type="button"
                onClick={() => onChange(medications.filter((_, i) => i !== index))}
                className="mb-0.5 rounded-full p-2.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-destructive"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">Remove medicine {index + 1}</span>
              </button>
            )}
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...medications, { ...EMPTY_MED }])}
        className="inline-flex min-h-6 items-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-primary-strong"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add medication
      </button>
    </fieldset>
  );
}

function medicationsValid(medications) {
  return (
    medications.length > 0 &&
    medications.every(
      (med) => med.name.trim() && med.dosage.trim() && med.frequency.trim() && med.duration.trim()
    )
  );
}

function PrescriptionList({ items, editingId, editForm, setEditForm, onEdit, onCancel, onSave, busyId }) {
  if (!items.length) {
    return (
      <EmptyState icon={FileText} title="No prescriptions yet">
        After an accepted visit, issue a prescription from the form above.
      </EmptyState>
    );
  }

  return (
    <ul className="space-y-3">
      {items.map((rx) => (
        <li key={rx._id} className="rounded-xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold text-foreground">{rx.patientId?.name ?? "Patient"}</p>
              <p className="text-xs text-muted-foreground">
                {rx.patientId?.email} · issued {formatDate(rx.createdAt)}
              </p>
            </div>
            {editingId === rx._id ? null : (
              <button
                type="button"
                onClick={() => onEdit(rx)}
                className="inline-flex min-h-6 items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-primary-strong"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </button>
            )}
          </div>

          {editingId === rx._id ? (
            <div className="mt-4 space-y-3.5 border-t border-border pt-4">
              <TextField
                id={`edit-diagnosis-${rx._id}`}
                label="Diagnosis"
                value={editForm.diagnosis}
                onChange={(event) => setEditForm((prev) => ({ ...prev, diagnosis: event.target.value }))}
              />
              <MedicationRows
                idPrefix={`edit-${rx._id}`}
                medications={editForm.medications}
                onChange={(medications) => setEditForm((prev) => ({ ...prev, medications }))}
              />
              <TextField
                id={`edit-notes-${rx._id}`}
                label="Notes"
                hint="optional"
                value={editForm.notes}
                onChange={(event) => setEditForm((prev) => ({ ...prev, notes: event.target.value }))}
              />
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSave(rx._id)}
                  disabled={busyId === rx._id}
                  className="inline-flex h-9 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong disabled:opacity-70"
                >
                  {busyId === rx._id ? "Saving…" : "Save changes"}
                </button>
                <button
                  type="button"
                  onClick={onCancel}
                  className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-3 space-y-2.5">
              <p className="text-sm font-medium text-foreground">
                <span className="text-muted-foreground">Diagnosis:</span> {rx.diagnosis}
              </p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {rx.medications?.map((med, index) => (
                  <li key={index} className="flex flex-wrap gap-x-2">
                    <span className="font-medium text-foreground">{med.name}</span>
                    <span>{med.dosage}</span>
                    <span>· {med.frequency}</span>
                    <span>· {med.duration}</span>
                  </li>
                ))}
              </ul>
              {rx.notes ? (
                <p className="text-sm leading-relaxed text-muted-foreground">{rx.notes}</p>
              ) : null}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function Prescriptions() {
  const { token } = useAuth();
  const preselected = useSearchParams().get("appointment");

  const [items, setItems] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    appointmentId: preselected ?? "",
    diagnosis: "",
    medications: [{ ...EMPTY_MED }],
    notes: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [pending, setPending] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ diagnosis: "", medications: [{ ...EMPTY_MED }], notes: "" });
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const [mine, appts] = await Promise.all([
        apiRequest("/prescriptions/mine?limit=50", { token }),
        apiRequest("/appointments/mine?limit=100", { token }),
      ]);
      setItems(mine.data ?? []);
      setAppointments(appts.data ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  // One prescription per visit, and only after the doctor accepted it.
  const eligible = useMemo(() => {
    const written = new Set(items.map((rx) => rx.appointmentId));
    return appointments.filter(
      (appt) =>
        ["accepted", "completed"].includes(appt.appointmentStatus) && !written.has(appt._id)
    );
  }, [appointments, items]);

  useEffect(() => {
    if (preselected && eligible.some((appt) => appt._id === preselected)) {
      setForm((prev) => ({ ...prev, appointmentId: preselected }));
    }
  }, [preselected, eligible]);

  const onCreate = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.appointmentId) nextErrors.appointmentId = "Pick the visit this prescription belongs to";
    if (form.diagnosis.trim().length < 2) nextErrors.diagnosis = "Enter a diagnosis";
    if (!medicationsValid(form.medications))
      nextErrors.medications = "Every medication needs a name, dosage, frequency, and duration";
    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setPending(true);
    try {
      await apiRequest("/prescriptions", {
        method: "POST",
        token,
        body: {
          appointmentId: form.appointmentId,
          diagnosis: form.diagnosis.trim(),
          medications: form.medications.map((med) => ({
            name: med.name.trim(),
            dosage: med.dosage.trim(),
            frequency: med.frequency.trim(),
            duration: med.duration.trim(),
          })),
          notes: form.notes.trim() || undefined,
        },
      });
      toast.success("Prescription published");
      setForm({ appointmentId: "", diagnosis: "", medications: [{ ...EMPTY_MED }], notes: "" });
      await load();
    } catch (err) {
      setFormErrors({ form: err.message });
      toast.error(err.message);
    } finally {
      setPending(false);
    }
  };

  const onEdit = (rx) => {
    setEditingId(rx._id);
    setEditForm({
      diagnosis: rx.diagnosis ?? "",
      medications: rx.medications?.length ? rx.medications : [{ ...EMPTY_MED }],
      notes: rx.notes ?? "",
    });
  };

  const onSave = async (id) => {
    if (editForm.diagnosis.trim().length < 2 || !medicationsValid(editForm.medications)) {
      toast.error("Diagnosis and every medication field are required");
      return;
    }
    setBusyId(id);
    try {
      await apiRequest(`/prescriptions/${id}`, {
        method: "PATCH",
        token,
        body: {
          diagnosis: editForm.diagnosis.trim(),
          medications: editForm.medications.map((med) => ({
            name: med.name.trim(),
            dosage: med.dosage.trim(),
            frequency: med.frequency.trim(),
            duration: med.duration.trim(),
          })),
          notes: editForm.notes.trim(),
        },
      });
      toast.success("Prescription updated");
      setEditingId(null);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const visitLabel = (appt) =>
    `${appt.patientId?.name ?? "Patient"} · ${formatWhen(appt.appointmentDate, appt.appointmentTime)}`;

  return (
    <>
      <PageHeader
        title="Prescriptions"
        subtitle="Publish one prescription per accepted visit. The patient can download it as a PDF afterwards, and you can still edit it if the treatment changes."
      />

      {error && (
        <div className="mb-6">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          <div className="h-64 animate-pulse rounded-xl border border-border bg-secondary/60" aria-busy="true" />
          <div className="h-32 animate-pulse rounded-xl border border-border bg-secondary/60" aria-busy="true" />
        </div>
      ) : (
        <div className="space-y-9">
          <section aria-labelledby="write-heading">
            <h2 id="write-heading" className="sr-only">
              Publish a prescription
            </h2>
            <SectionLabel>New prescription</SectionLabel>
            {eligible.length ? (
              <form onSubmit={onCreate} className="space-y-4 rounded-xl border border-border bg-card p-5" noValidate>
                <FormAlert>{formErrors.form}</FormAlert>
                <SelectField
                  id="appointmentId"
                  label="Visit"
                  value={form.appointmentId}
                  error={formErrors.appointmentId}
                  onChange={(event) => {
                    setForm((prev) => ({ ...prev, appointmentId: event.target.value }));
                    setFormErrors({});
                  }}
                >
                  <option value="">Choose an accepted visit</option>
                  {eligible.map((appt) => (
                    <option key={appt._id} value={appt._id}>
                      {visitLabel(appt)}
                    </option>
                  ))}
                </SelectField>
                <TextField
                  id="diagnosis"
                  label="Diagnosis"
                  value={form.diagnosis}
                  error={formErrors.diagnosis}
                  onChange={(event) => {
                    setForm((prev) => ({ ...prev, diagnosis: event.target.value }));
                    setFormErrors((prev) => ({ ...prev, diagnosis: undefined }));
                  }}
                />
                <MedicationRows
                  idPrefix="new"
                  medications={form.medications}
                  onChange={(medications) => {
                    setForm((prev) => ({ ...prev, medications }));
                    setFormErrors((prev) => ({ ...prev, medications: undefined }));
                  }}
                />
                {formErrors.medications && (
                  <p className="text-xs text-destructive">{formErrors.medications}</p>
                )}
                <TextField
                  id="notes"
                  label="Notes"
                  hint="optional"
                  placeholder="Follow-up, diet, or tests"
                  value={form.notes}
                  onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
                />
                <button
                  type="submit"
                  disabled={pending}
                  className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {pending ? "Publishing…" : "Publish prescription"}
                </button>
              </form>
            ) : (
              <EmptyState
                icon={FileText}
                title="No visits ready for a prescription"
                action={
                  <Link
                    href="/dashboard/requests"
                    className="inline-flex h-10 items-center rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent"
                  >
                    Go to requests
                  </Link>
                }
              >
                Accept a booking first. Each accepted or completed visit gets one prescription.
              </EmptyState>
            )}
          </section>

          <section aria-labelledby="issued-heading">
            <h2 id="issued-heading" className="sr-only">
              Published prescriptions
            </h2>
            <SectionLabel>Published · {items.length}</SectionLabel>
            <PrescriptionList
              items={items}
              editingId={editingId}
              editForm={editForm}
              setEditForm={setEditForm}
              onEdit={onEdit}
              onCancel={() => setEditingId(null)}
              onSave={onSave}
              busyId={busyId}
            />
          </section>
        </div>
      )}
    </>
  );
}

const LoadingBlock = () => (
  <div className="h-64 animate-pulse rounded-xl border border-border bg-secondary/60" aria-busy="true" />
);

export default function PrescriptionsPage() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingBlock />;
  if (user?.role === "patient") return <PatientPrescriptions />;
  if (user?.role !== "doctor") {
    return (
      <EmptyState icon={FileText} title="Prescriptions are private">
        Only a doctor can publish a prescription and only its patient can download it.
      </EmptyState>
    );
  }
  // useSearchParams needs the boundary for the doctor's form.
  return (
    <Suspense fallback={<LoadingBlock />}>
      <Prescriptions />
    </Suspense>
  );
}