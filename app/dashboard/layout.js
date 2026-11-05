import { Suspense } from "react";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { DashboardNav } from "@/components/dashboard/DashboardNav";

export const metadata = { title: "Dashboard" };

// The guard and the nav read usePathname, so the shell needs a boundary.
function ShellFallback() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6" aria-busy="true">
      <div className="h-8 w-48 animate-pulse rounded-md bg-secondary" />
      <div className="mt-6 h-64 animate-pulse rounded-xl bg-secondary/60" />
    </div>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <ProtectedRoute>
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
          <div className="lg:grid lg:grid-cols-[13rem_1fr] lg:gap-10">
            <DashboardNav />
            <div className="min-w-0">{children}</div>
          </div>
        </div>
      </ProtectedRoute>
    </Suspense>
  );
}