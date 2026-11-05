"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Receipt } from "lucide-react";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/dashboard/DataStates";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { useAuth } from "@/components/providers/AuthProvider";
import { apiRequest, formatDate, formatFee } from "@/lib/api";

export default function PaymentsPage() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/payments/mine?limit=50", { token });
      setItems(res.data ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <PageHeader
        title="Payments"
        subtitle="Every consultation fee charged to your account, newest first."
      />

      {error && (
        <div className="mb-6">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={3} />
      ) : items.length ? (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[34rem] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                <th scope="col" className="px-4 py-2.5 font-semibold">Date</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Doctor</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Amount</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Transaction</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((payment) => (
                <tr
                  key={payment._id}
                  className="border-b border-border/70 last:border-0 hover:bg-secondary/40"
                >
                  <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-foreground">
                    {formatDate(payment.paymentDate)}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-foreground">
                      {payment.doctorId?.doctorName ?? "Doctor unavailable"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {payment.doctorId?.specialization}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-semibold tabular-nums text-foreground">
                    {formatFee(payment.amount)}
                  </td>
                  <td className="px-4 py-3.5">
                    <code
                      title={payment.transactionId}
                      className="block max-w-[12rem] truncate font-mono text-xs text-muted-foreground"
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
      ) : (
        <EmptyState
          icon={Receipt}
          title="No payments yet"
          action={
            <Link
              href="/dashboard/appointments"
              className="inline-flex h-10 items-center rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent"
            >
              Go to appointments
            </Link>
          }
        >
          Consultation fees you pay appear here with their Stripe transaction reference.
        </EmptyState>
      )}
    </>
  );
}