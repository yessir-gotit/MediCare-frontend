"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { needsRole } from "@/lib/auth";

function AuthLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6" aria-busy="true">
      <p className="sr-only">Checking your session…</p>
      <div className="h-8 w-56 animate-pulse rounded-md bg-secondary" />
      <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded-md bg-secondary" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-36 animate-pulse rounded-xl border border-border bg-secondary/60" />
        ))}
      </div>
    </div>
  );
}

export function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const wrongRole = Boolean(user && roles?.length && !roles.includes(user.role));
  // Half-registered Google accounts must finish the picker before any dashboard.
  const unfinished = needsRole(user);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (unfinished) router.replace("/register/complete");
    else if (wrongRole) router.replace("/dashboard");
  }, [loading, user, unfinished, wrongRole, pathname, router]);

  if (loading || !user || unfinished || wrongRole) return <AuthLoading />;
  return children;
}
