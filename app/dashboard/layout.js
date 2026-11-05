import { ProtectedRoute } from "@/components/guards/ProtectedRoute";

export const metadata = { title: "Dashboard" };

export default function DashboardLayout({ children }) {
  return (
    <ProtectedRoute>
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">{children}</div>
    </ProtectedRoute>
  );
}