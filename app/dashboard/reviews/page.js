"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Pencil, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, ErrorState } from "@/components/dashboard/DataStates";
import { PageHeader, SectionLabel } from "@/components/dashboard/PageHeader";
import { FormAlert, SelectField, TextField } from "@/components/forms/Field";
import { RatingInput } from "@/components/reviews/RatingInput";
import { useAuth } from "@/components/providers/AuthProvider";
import { canReview, formatWhen } from "@/lib/appointments";
import { apiRequest, formatDate } from "@/lib/api";

function Reviews() {
  const { token } = useAuth();
  const preselected = useSearchParams().get("appointment");

  const [reviews, setReviews] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({ appointmentId: preselected ?? "", rating: 0, reviewText: "" });
  const [formErrors, setFormErrors] = useState({});
  const [pending, setPending] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ rating: 0, reviewText: "" });
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const [mine, appts] = await Promise.all([
        apiRequest("/reviews/mine?limit=50", { token }),
        apiRequest("/appointments/mine?status=completed&limit=50", { token }),
      ]);
      setReviews(mine.data ?? []);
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

  // Only completed, paid visits that have no review yet can be reviewed.
  const eligible = useMemo(() => {
    const reviewed = new Set(reviews.map((review) => review.appointmentId));
    return appointments.filter((appt) => canReview(appt) && !reviewed.has(appt._id));
  }, [appointments, reviews]);

  useEffect(() => {
    if (preselected && eligible.some((appt) => appt._id === preselected)) {
      setForm((prev) => ({ ...prev, appointmentId: preselected }));
    }
  }, [preselected, eligible]);

  const onCreate = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.appointmentId) nextErrors.appointmentId = "Pick the visit you want to review";
    if (!form.rating) nextErrors.rating = "Choose a rating";
    if (form.reviewText.trim().length < 2) nextErrors.reviewText = "Write at least a few words";
    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setPending(true);
    try {
      await apiRequest("/reviews", {
        method: "POST",
        token,
        body: {
          appointmentId: form.appointmentId,
          rating: form.rating,
          reviewText: form.reviewText.trim(),
        },
      });
      toast.success("Review published");
      setForm({ appointmentId: "", rating: 0, reviewText: "" });
      await load();
    } catch (err) {
      setFormErrors({ form: err.message });
      toast.error(err.message);
    } finally {
      setPending(false);
    }
  };

  const onUpdate = async (id) => {
    if (!editForm.rating) return;
    setBusyId(id);
    try {
      await apiRequest(`/reviews/${id}`, {
        method: "PATCH",
        token,
        body: { rating: editForm.rating, reviewText: editForm.reviewText.trim() },
      });
      toast.success("Review updated");
      setEditingId(null);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const onDelete = async (review) => {
    if (!window.confirm("Delete this review? The doctor's rating is recalculated.")) return;
    setBusyId(review._id);
    try {
      await apiRequest(`/reviews/${review._id}`, { method: "DELETE", token });
      toast.success("Review deleted");
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const apptLabel = (appt) =>
    `${appt.doctorId?.doctorName ?? "Doctor"} · ${formatWhen(appt.appointmentDate, appt.appointmentTime)}`;

  return (
    <>
      <PageHeader
        title="Reviews"
        subtitle="Rate a visit after it is completed and paid. Editing or deleting a review updates the doctor's average."
      />

      {error && (
        <div className="mb-6">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          <div className="h-52 animate-pulse rounded-xl border border-border bg-secondary/60" aria-busy="true" />
          <div className="h-28 animate-pulse rounded-xl border border-border bg-secondary/60" aria-busy="true" />
        </div>
      ) : (
        <div className="space-y-9">
          <section aria-labelledby="write-heading">
            <h2 id="write-heading" className="sr-only">
              Write a review
            </h2>
            <SectionLabel>Write a review</SectionLabel>
            {eligible.length ? (
              <form
                onSubmit={onCreate}
                className="space-y-4 rounded-xl border border-border bg-card p-5"
                noValidate
              >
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
                  <option value="">Choose a completed visit</option>
                  {eligible.map((appt) => (
                    <option key={appt._id} value={appt._id}>
                      {apptLabel(appt)}
                    </option>
                  ))}
                </SelectField>
                <RatingInput
                  id="rating"
                  value={form.rating}
                  legend="Your rating"
                  onChange={(rating) => {
                    setForm((prev) => ({ ...prev, rating }));
                    setFormErrors((prev) => ({ ...prev, rating: undefined }));
                  }}
                />
                {formErrors.rating && <p className="text-xs text-destructive">{formErrors.rating}</p>}
                <TextField
                  id="reviewText"
                  label="Your experience"
                  hint="max 1000 characters"
                  placeholder="How was the consultation?"
                  value={form.reviewText}
                  maxLength={1000}
                  error={formErrors.reviewText}
                  onChange={(event) => {
                    setForm((prev) => ({ ...prev, reviewText: event.target.value }));
                    setFormErrors({});
                  }}
                />
                <button
                  type="submit"
                  disabled={pending}
                  className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {pending ? "Publishing…" : "Publish review"}
                </button>
              </form>
            ) : (
              <EmptyState
                icon={Star}
                title="Everything is reviewed"
                action={
                  <Link
                    href="/dashboard/appointments"
                    className="inline-flex h-10 items-center rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent"
                  >
                    Go to appointments
                  </Link>
                }
              >
                Reviews open once a visit is completed and paid.
              </EmptyState>
            )}
          </section>

          <section aria-labelledby="mine-heading">
            <h2 id="mine-heading" className="sr-only">
              Your reviews
            </h2>
            <SectionLabel>Your reviews · {reviews.length}</SectionLabel>
            {reviews.length ? (
              <ul className="space-y-3">
                {reviews.map((review) => (
                  <li key={review._id} className="rounded-xl border border-border bg-card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground">
                          {review.doctorId?.doctorName ?? "Doctor"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {review.doctorId?.specialization} · {formatDate(review.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5`}>
                          {[1, 2, 3, 4, 5].map((score) => (
                            <Star
                              key={score}
                              className={
                                score <= review.rating
                                  ? "h-4 w-4 fill-primary text-primary"
                                  : "h-4 w-4 fill-transparent text-border"
                              }
                              aria-hidden="true"
                            />
                          ))}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(review._id);
                            setEditForm({ rating: review.rating, reviewText: review.reviewText });
                          }}
                          className="inline-flex min-h-6 items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-primary-strong"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(review)}
                          disabled={busyId === review._id}
                          className="inline-flex min-h-6 items-center gap-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-destructive disabled:opacity-60"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Delete
                        </button>
                      </div>
                    </div>

                    {editingId === review._id ? (
                      <div className="mt-4 space-y-3 border-t border-border pt-4">
                        <RatingInput
                          id={`edit-rating-${review._id}`}
                          legend="Rating"
                          value={editForm.rating}
                          onChange={(rating) => setEditForm((prev) => ({ ...prev, rating }))}
                        />
                        <TextField
                          id={`edit-text-${review._id}`}
                          label="Your experience"
                          value={editForm.reviewText}
                          maxLength={1000}
                          onChange={(event) =>
                            setEditForm((prev) => ({ ...prev, reviewText: event.target.value }))
                          }
                        />
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onUpdate(review._id)}
                            disabled={busyId === review._id}
                            className="inline-flex h-9 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong disabled:opacity-70"
                          >
                            {busyId === review._id ? "Saving…" : "Save"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                        {review.reviewText}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={Star} title="No reviews yet">
                Reviews you publish on completed visits show up here.
              </EmptyState>
            )}
          </section>
        </div>
      )}
    </>
  );
}

export default function ReviewsPage() {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse rounded-xl border border-border bg-secondary/60" aria-busy="true" />}
    >
      <Reviews />
    </Suspense>
  );
}