"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Receipt, Wallet } from "lucide-react";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/dashboard/DataStates";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Pagination } from "@/components/dashboard/Pagination";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { useAuth } from "@/components/providers/AuthProvider";
import { apiRequest, formatDate, formatFee, initials } from "@/lib/api";
import { withParams } from "@/lib/utils";

function Party({ name, detail }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-[11px] font-semibold text-primary">
        {initials(name)}
      </span>
      <div className="min-w-0">
        <p className="truncate font-medium text-foreground">{name ?? "Unavailable"}</p>
        <p className="truncate text-xs text-muted-foreground">{detail}</p>
      </div>
    </div>
  );
}

function PaymentsPanel() {
  const { token } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const page = Math.max(1, Number(params.get("page")) || 1);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const [res, stats] = await Promise.all([
        apiRequest("/payments", { token, params: { page, limit: 20 } }),
        apiRequest("/stats/admin", { token }),
      ]);
      setRows(res.data ?? []);
      setPagination(res.pagination);
      setRevenue(stats.data?.totalRevenue ?? 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, page]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <PageHeader
        title="Payments"
        subtitle="Every consultation fee Stripe has settled, newest first."
      />

      <div className="mb-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Total collected
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Wallet className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-foreground">
            {loading || revenue === null ? "—" : formatFee(revenue)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Payments recorded
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Receipt className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-foreground">
            {loading ? "—" : (pagination?.total ?? rows.length)}
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-5">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={5} columns={4} />
      ) : rows.length ? (
        <>
          {/* Table on desktop, cards below md so the transaction stays readable. */}
          <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
            <table className="w-full min-w-[38rem] border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                  <th scope="col" className="px-4 py-2.5 font-semibold">Date</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Patient</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Doctor</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Amount</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((payment) => (
                  <tr
                    key={payment._id}
                    className="border-b border-border/70 align-middle last:border-0 hover:bg-secondary/40"
                  >
                    <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-foreground">
                      {formatDate(payment.paymentDate)}
                    </td>
                    <td className="px-4 py-3.5">
                      <Party name={payment.patientId?.name} detail={payment.patientId?.email} />
                    </td>
                    <td className="px-4 py-3.5">
                      <Party
                        name={payment.doctorId?.doctorName ?? "Doctor unavailable"}
                        detail={payment.doctorId?.specialization}
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold tabular-nums text-foreground">
                        {formatFee(payment.amount)}
                      </p>
                      <code
                        title={payment.transactionId}
                        className="block max-w-[9rem] truncate font-mono text-[11px] text-muted-foreground"
                      >
                        {payment.transactionId}
                      </code>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge value={payment.paymentStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-2.5 md:hidden">
            {rows.map((payment) => (
              <li key={payment._id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold tabular-nums text-foreground">
                    {formatFee(payment.amount)}
                  </p>
                  <StatusBadge value={payment.paymentStatus} />
                </div>
                <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                  {formatDate(payment.paymentDate)}
                </p>
                <div className="mt-3 space-y-2.5">
                  <Party name={payment.patientId?.name} detail={payment.patientId?.email} />
                  <Party
                    name={payment.doctorId?.doctorName ?? "Doctor unavailable"}
                    detail={payment.doctorId?.specialization}
                  />
                </div>
                <code className="mt-3 block truncate border-t border-border/70 pt-3 font-mono text-xs text-muted-foreground">
                  {payment.transactionId}
                </code>
              </li>
            ))}
          </ul>

          <Pagination
            page={page}
            pages={pagination?.pages ?? 1}
            onChange={(next) =>
              router.replace(withParams(pathname, params, { page: String(next) }), {
                scroll: false,
              })
            }
          />
        </>
      ) : (
        <EmptyState icon={Receipt} title="No payments yet">
          Payments appear here after a patient settles a consultation fee through Stripe.
        </EmptyState>
      )}
    </>
  );
}

export default function PaymentManagementPage() {
  return (
    <ProtectedRoute roles={["admin"]}>
      <Suspense fallback={<TableSkeleton rows={5} columns={4} />}>
        <PaymentsPanel />
      </Suspense>
    </ProtectedRoute>
  );
}