"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, Trash2, UserCheck, UserX, Users } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/dashboard/DataStates";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Pagination } from "@/components/dashboard/Pagination";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { useAuth } from "@/components/providers/AuthProvider";
import { apiRequest, formatDate, initials } from "@/lib/api";
import { withParams } from "@/lib/utils";

const CONTROL =
  "h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground shadow-sm transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30";

const BTN =
  "inline-flex min-h-6 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

function AccountCell({ row }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-[11px] font-semibold text-primary">
        {initials(row.name)}
      </span>
      <div className="min-w-0">
        <p className="truncate font-medium text-foreground">{row.name}</p>
        <p className="truncate text-xs text-muted-foreground">{row.email}</p>
      </div>
    </div>
  );
}

function Actions({ row, self, busy, onToggle, onDelete }) {
  if (self) return <span className="text-xs text-muted-foreground">Your account</span>;
  const suspended = row.status === "suspended";
  return (
    <>
      <button
        type="button"
        onClick={() => onToggle(row)}
        disabled={busy}
        className={
          suspended
            ? `${BTN} text-primary hover:bg-accent`
            : `${BTN} text-amber-700 hover:bg-amber-500/10`
        }
      >
        {suspended ? (
          <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <UserX className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {busy ? "Saving…" : suspended ? "Activate" : "Suspend"}
      </button>
      <button
        type="button"
        onClick={() => onDelete(row)}
        disabled={busy}
        className={`${BTN} text-muted-foreground hover:bg-secondary hover:text-destructive`}
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        Delete
      </button>
    </>
  );
}

function UsersPanel() {
  const { user, token } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const page = Math.max(1, Number(params.get("page")) || 1);
  const role = params.get("role") ?? "";
  const status = params.get("status") ?? "";
  const appliedSearch = params.get("search") ?? "";

  const [search, setSearch] = useState(appliedSearch);
  const lastPushed = useRef(appliedSearch);

  const apply = (updates) =>
    router.replace(withParams(pathname, params, updates), { scroll: false });

  // Debounced search keeps the URL shareable without a request per keystroke.
  useEffect(() => {
    if (search === lastPushed.current) return;
    const timer = setTimeout(() => {
      lastPushed.current = search;
      router.replace(withParams(pathname, params, { search, page: "" }), { scroll: false });
    }, 350);
    return () => clearTimeout(timer);
  }, [search, params, pathname, router]);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/users", {
        token,
        params: {
          page,
          limit: 20,
          role: params.get("role"),
          status: params.get("status"),
          search: params.get("search"),
        },
      });
      setRows(res.data ?? []);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, page, params]);

  useEffect(() => {
    load();
  }, [load]);

  const onToggle = async (row) => {
    const suspend = row.status !== "suspended";
    const question = suspend
      ? `Suspend ${row.name}? They cannot log in until you reactivate the account.`
      : `Reactivate ${row.name}? They can log in again right away.`;
    if (!window.confirm(question)) return;
    setBusyId(row._id);
    try {
      await apiRequest(`/users/${row._id}/${suspend ? "suspend" : "activate"}`, {
        method: "PATCH",
        token,
      });
      toast.success(suspend ? "Account suspended" : "Account reactivated");
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const onDelete = async (row) => {
    if (!window.confirm(`Delete ${row.name} permanently? This cannot be undone.`)) return;
    setBusyId(row._id);
    try {
      await apiRequest(`/users/${row._id}`, { method: "DELETE", token });
      toast.success("Account deleted");
      // Step back a page when the last row on it disappears.
      if (rows.length === 1 && page > 1) apply({ page: String(page - 1) });
      else await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const hasFilters = Boolean(appliedSearch || role || status);

  return (
    <>
      <PageHeader
        title="Users"
        subtitle="Every patient, doctor, and admin account. Suspend or delete an account when needed."
      />

      <div className="mb-5 rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[1.6fr_1fr_1fr]">
          <div className="relative">
            <label htmlFor="user-search" className="sr-only">
              Search users by name or email
            </label>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="user-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or email"
              className={`${CONTROL} pl-9`}
            />
          </div>
          <div>
            <label htmlFor="user-role" className="sr-only">
              Role
            </label>
            <select
              id="user-role"
              value={role}
              onChange={(event) => apply({ role: event.target.value, page: "" })}
              className={CONTROL}
            >
              <option value="">All roles</option>
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div>
            <label htmlFor="user-status" className="sr-only">
              Status
            </label>
            <select
              id="user-status"
              value={status}
              onChange={(event) => apply({ status: event.target.value, page: "" })}
              className={CONTROL}
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              lastPushed.current = "";
              router.replace(pathname, { scroll: false });
            }}
            className="mt-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Clear filters
          </button>
        )}
      </div>

      {error && (
        <div className="mb-5">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={5} />
      ) : rows.length ? (
        <>
          {/* Table on desktop, cards below md so actions stay reachable. */}
          <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
            <table className="w-full min-w-[40rem] border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                  <th scope="col" className="px-4 py-2.5 font-semibold">Account</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Role</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Joined</th>
                  <th scope="col" className="px-4 py-2.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row._id}
                    className="border-b border-border/70 align-middle last:border-0 hover:bg-secondary/40"
                  >
                    <td className="px-4 py-3.5">
                      <AccountCell row={row} />
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold capitalize text-muted-foreground">
                        {row.role}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge value={row.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-muted-foreground">
                      {formatDate(row.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <Actions
                          row={row}
                          self={row._id === user._id}
                          busy={busyId === row._id}
                          onToggle={onToggle}
                          onDelete={onDelete}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-2.5 md:hidden">
            {rows.map((row) => (
              <li key={row._id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <AccountCell row={row} />
                  <StatusBadge value={row.status} />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  <span className="capitalize">{row.role}</span> · joined {formatDate(row.createdAt)}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
                  <Actions
                    row={row}
                    self={row._id === user._id}
                    busy={busyId === row._id}
                    onToggle={onToggle}
                    onDelete={onDelete}
                  />
                </div>
              </li>
            ))}
          </ul>

          <Pagination
            page={page}
            pages={pagination?.pages ?? 1}
            onChange={(next) => apply({ page: String(next) })}
          />
        </>
      ) : (
        <EmptyState icon={Users} title="No accounts match">
          Try a different search, or clear the role and status filters.
        </EmptyState>
      )}
    </>
  );
}

export default function UsersPage() {
  return (
    <ProtectedRoute roles={["admin"]}>
      <Suspense fallback={<TableSkeleton rows={5} />}>
        <UsersPanel />
      </Suspense>
    </ProtectedRoute>
  );
}
