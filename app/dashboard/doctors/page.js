"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BadgeCheck, Check, FileText, RotateCcw, ShieldX, Stethoscope, X } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/dashboard/DataStates";
import { PageHeader, SectionLabel } from "@/components/dashboard/PageHeader";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { useAuth } from "@/components/providers/AuthProvider";
import { apiRequest, formatFee, initials } from "@/lib/api";

const BTN =
  "inline-flex min-h-6 items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

function Identity({ doctor }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-xs font-semibold text-primary">
        {initials(doctor.doctorName)}
      </span>
      <div className="min-w-0">
        <p className="truncate font-medium text-foreground">{doctor.doctorName}</p>
        <p className="truncate text-xs text-muted-foreground">
          {doctor.specialization} · {doctor.hospitalName}
        </p>
      </div>
    </div>
  );
}

function DoctorActions({ doctor, busy, onAction }) {
  const { verificationStatus } = doctor;
  return (
    <>
      {verificationStatus !== "verified" ? (
        <button
          type="button"
          onClick={() => onAction(doctor, "verify")}
          disabled={busy}
          className={`${BTN} bg-primary text-primary-foreground hover:bg-primary-strong`}
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          {busy ? "Saving…" : "Verify"}
        </button>
      ) : null}
      {verificationStatus === "pending" ? (
        <button
          type="button"
          onClick={() => onAction(doctor, "reject")}
          disabled={busy}
          className={`${BTN} border border-border text-muted-foreground hover:bg-secondary hover:text-foreground`}
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          Reject
        </button>
      ) : null}
      {verificationStatus === "verified" ? (
        <button
          type="button"
          onClick={() => onAction(doctor, "cancel-verification")}
          disabled={busy}
          className={`${BTN} text-muted-foreground hover:bg-secondary hover:text-destructive`}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          {busy ? "Saving…" : "Revoke verification"}
        </button>
      ) : null}
      {verificationStatus === "rejected" ? (
        <button
          type="button"
          onClick={() => onAction(doctor, "cancel-verification")}
          disabled={busy}
          className={`${BTN} text-muted-foreground hover:bg-secondary hover:text-foreground`}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Back to pending
        </button>
      ) : null}
      {verificationStatus === "verified" ? (
        <Link
          href={`/doctors/${doctor._id}`}
          className={`${BTN} text-primary hover:bg-accent`}
        >
          View profile
        </Link>
      ) : null}
    </>
  );
}

function Credentials({ doctor }) {
  const uploaded = doctor.licenseDocumentUrl;
  const hasAny = doctor.licenseNumber || uploaded;

  if (!hasAny) {
    return (
      <p className="mt-3 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-700">
        <ShieldX className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        No license on file. Reject and ask the doctor to add one before approving.
      </p>
    );
  }

  return (
    <div className="mt-3 rounded-lg border border-border bg-secondary/40 p-3.5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        Credentials on file
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        {uploaded ? (
          <a href={uploaded} target="_blank" rel="noreferrer" className="shrink-0">
            {/\.pdf(\?|$)/i.test(uploaded) ? (
              <span className="flex h-14 w-14 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={uploaded}
                alt={`License document for ${doctor.doctorName}`}
                className="h-14 w-14 rounded-md border border-border object-cover"
              />
            )}
          </a>
        ) : null}
        <div className="min-w-0">
          <p className="font-mono text-sm font-semibold tabular-nums text-foreground">
            {doctor.licenseNumber || "No license number"}
          </p>
          {uploaded ? (
            <a
              href={uploaded}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-medium text-primary hover:underline"
            >
              Open document
            </a>
          ) : (
            <p className="text-xs text-muted-foreground">Document not attached</p>
          )}
          {doctor.verifiedAt && doctor.verificationStatus !== "pending" ? (
            <p className="mt-1 text-[11px] text-muted-foreground">
              Last decision {new Date(doctor.verifiedAt).toLocaleDateString("en-GB")}
            </p>
          ) : null}
        </div>
      </div>
      {doctor.verificationNote ? (
        <p className="mt-2.5 border-t border-border/70 pt-2.5 text-xs leading-relaxed text-muted-foreground">
          <span className="font-semibold text-foreground">Note to doctor:</span>{" "}
          {doctor.verificationNote}
        </p>
      ) : null}
    </div>
  );
}

function PendingCard({ doctor, busy, onAction }) {
  return (
    <li className="rounded-xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Identity doctor={doctor} />
        <StatusBadge value={doctor.verificationStatus} />
      </div>

      <dl className="mt-3.5 grid gap-2 text-sm sm:grid-cols-2">
        {[
          ["Qualifications", doctor.qualifications],
          ["Experience", `${doctor.experience} years`],
          ["Consultation fee", formatFee(doctor.consultationFee)],
          ["Email", doctor.email],
          ["Working days", doctor.availableDays?.join(" · ") || "Not set"],
          ["Time slots", doctor.availableSlots?.join(" · ") || "Not set"],
        ].map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              {label}
            </dt>
            <dd className="mt-0.5 truncate text-foreground">{value}</dd>
          </div>
        ))}
      </dl>

      <Credentials doctor={doctor} />

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3.5">
        <DoctorActions doctor={doctor} busy={busy} onAction={onAction} />
      </div>
    </li>
  );
}function CompactList({ doctors, busy, onAction }) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {doctors.map((doctor) => (
        <li
          key={doctor._id}
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
        >
          <Identity doctor={doctor} />
          <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums text-muted-foreground">
            <span>{formatFee(doctor.consultationFee)}</span>
            <span>{doctor.experience} yrs</span>
            {doctor.totalReviews ? (
              <span>
                {Number(doctor.avgRating).toFixed(1)} ★ · {doctor.totalReviews}
              </span>
            ) : (
              <span>No reviews</span>
            )}
            <StatusBadge value={doctor.verificationStatus} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <DoctorActions doctor={doctor} busy={busy === doctor._id} onAction={onAction} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function VerificationQueue() {
  const { token } = useAuth();
  const [groups, setGroups] = useState({ pending: [], verified: [], rejected: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const fetchGroup = (verificationStatus) =>
        apiRequest("/doctors", {
          token,
          params: { verificationStatus, limit: 50 },
        }).then((res) => res.data ?? []);
      const [pending, verified, rejected] = await Promise.all([
        fetchGroup("pending"),
        fetchGroup("verified"),
        fetchGroup("rejected"),
      ]);
      setGroups({ pending, verified, rejected });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const onAction = async (doctor, action) => {
    // Rejecting without a reason leaves the doctor stuck with no way to fix it.
    let note;
    if (action === "reject") {
      note = window.prompt(
        `Why is ${doctor.doctorName}'s verification being rejected?\nThe doctor sees this and can resubmit.`,
        "License number could not be verified in the medical register."
      );
      if (note === null) return;
    }
    if (
      action === "cancel-verification" &&
      doctor.verificationStatus === "verified" &&
      !window.confirm(`Revoke verification for ${doctor.doctorName}? They leave Find Doctors until re-approved.`)
    )
      return;

    setBusyId(doctor._id);
    try {
      await apiRequest(`/doctors/${doctor._id}/${action}`, {
        method: "PATCH",
        token,
        body: note ? { note: note.trim() } : undefined,
      });
      toast.success(
        {
          verify: "Doctor verified and now bookable",
          reject: "Verification rejected",
          "cancel-verification": "Profile moved back to pending",
        }[action]
      );
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const sections = [
    {
      key: "pending",
      label: `Waiting for review · ${groups.pending.length}`,
      empty: { icon: BadgeCheck, title: "Nothing to review", copy: "New doctor registrations land here before they can be booked." },
    },
    {
      key: "verified",
      label: `Verified · ${groups.verified.length}`,
      empty: { icon: Stethoscope, title: "No verified doctors yet", copy: "Approve a pending profile and it appears on Find Doctors." },
    },
    {
      key: "rejected",
      label: `Rejected · ${groups.rejected.length}`,
      empty: { icon: ShieldX, title: "No rejected profiles", copy: "Rejections are kept here so they can be reopened later." },
    },
  ];

  return (
    <>
      <PageHeader
        title="Doctors"
        subtitle="Approve new doctors before patients can book them, and revoke verification when a profile no longer holds up."
      />

      {error && (
        <div className="mb-6">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}

      {loading ? (
        <div className="space-y-8">
          <TableSkeleton rows={2} columns={4} />
          <TableSkeleton rows={3} columns={4} />
        </div>
      ) : (
        <div className="space-y-9">
          {sections.map(({ key, label, empty }) => (
            <section key={key} aria-label={label}>
              <SectionLabel>{label}</SectionLabel>
              {groups[key].length ? (
                key === "pending" ? (
                  <ul className="space-y-3">
                    {groups[key].map((doctor) => (
                      <PendingCard
                        key={doctor._id}
                        doctor={doctor}
                        busy={busyId === doctor._id}
                        onAction={onAction}
                      />
                    ))}
                  </ul>
                ) : (
                  <CompactList
                    doctors={groups[key]}
                    busy={busyId}
                    onAction={onAction}
                  />
                )
              ) : (
                <EmptyState icon={empty.icon} title={empty.title}>
                  {empty.copy}
                </EmptyState>
              )}
            </section>
          ))}
        </div>
      )}
    </>
  );
}

export default function DoctorsPage() {
  return (
    <ProtectedRoute roles={["admin"]}>
      <VerificationQueue />
    </ProtectedRoute>
  );
}
