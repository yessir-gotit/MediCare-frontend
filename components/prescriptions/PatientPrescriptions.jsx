"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, FileText } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/dashboard/DataStates";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Pagination } from "@/components/dashboard/Pagination";
import { useAuth } from "@/components/providers/AuthProvider";
import { apiRequest } from "@/lib/api";

const LIMIT = 20;

// The PDF prints the issue date in UTC, so the list must not shift it by the
// browser's timezone. Other callers of the shared formatter stay local-time.
function issuedDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function PatientPrescriptions() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 0, total: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/prescriptions/mine", { token, params: { page, limit: LIMIT } });
      setItems(res.data ?? []);
      setPagination(res.pagination ?? { page, pages: 0, total: 0 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, page]);

  useEffect(() => {
    load();
  }, [load]);

  const download = async (rx) => {
    setDownloadingId(rx._id);
    try {
      const blob = await apiRequest(`/prescriptions/${rx._id}/pdf`, { token, responseType: "blob" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `prescription-${rx._id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Prescriptions"
        subtitle="Download the prescription your doctor published after an accepted visit."
      />

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <TableSkeleton rows={3} columns={4} />
      ) : items.length === 0 ? (
        <EmptyState icon={FileText} title="No prescriptions yet">
          Prescriptions appear here after your doctor publishes them.
        </EmptyState>
      ) : (
        <>
          <ul className="space-y-3">
            {items.map((rx) => (
              <li
                key={rx._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-5"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">
                    {rx.doctorId?.doctorName ?? "Prescriber"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {[rx.doctorId?.specialization, `issued ${issuedDate(rx.createdAt)}`]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <p className="mt-1 truncate text-sm text-muted-foreground">{rx.diagnosis}</p>
                </div>
                <button
                  type="button"
                  onClick={() => download(rx)}
                  disabled={downloadingId !== null}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  {downloadingId === rx._id ? "Preparing…" : "Download PDF"}
                </button>
              </li>
            ))}
          </ul>
          <Pagination page={pagination.page ?? page} pages={pagination.pages ?? 0} onChange={setPage} />
        </>
      )}
    </>
  );
}
