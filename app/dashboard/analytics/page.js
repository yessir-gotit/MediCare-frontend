"use client";

import { useCallback, useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState, ErrorState } from "@/components/dashboard/DataStates";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { useAuth } from "@/components/providers/AuthProvider";
import { apiRequest, formatFee } from "@/lib/api";

// Recharts writes plain SVG attributes, so the CSS tokens are resolved to
// concrete colours here instead of being passed as var() references.
const TOKENS = ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5"];

function useChartTheme() {
  const [theme, setTheme] = useState(null);

  useEffect(() => {
    const read = () => {
      const css = getComputedStyle(document.documentElement);
      const value = (name) => css.getPropertyValue(name).trim();
      setTheme({
        colors: TOKENS.map(value),
        card: value("--card"),
        border: value("--border"),
        secondary: value("--secondary"),
        muted: value("--muted-foreground"),
        foreground: value("--foreground"),
      });
    };
    read();
    // Re-read the palette when the theme toggle flips the dark class.
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return theme;
}

function shortName(name) {
  return String(name ?? "").replace(/^dr\.?\s+/i, "");
}

function DoctorPerformance({ doctors, theme }) {
  const rated = doctors.filter((doctor) => doctor.totalReviews > 0);
  const data = rated.map((doctor) => ({
    name: shortName(doctor.doctorName),
    specialization: doctor.specialization,
    rating: Number(doctor.avgRating) || 0,
    reviews: doctor.totalReviews,
  }));

  if (!data.length) {
    return (
      <EmptyState icon={BarChart3} title="No verified doctors yet">
        Ratings appear once verified doctors collect reviews from completed visits.
      </EmptyState>
    );
  }

  return (
    <>
      <div
        role="img"
        aria-label={`Average patient rating per verified doctor, ${data.length} doctors`}
        className="min-w-0"
      >
        <ResponsiveContainer width="100%" height={Math.max(220, data.length * 38)}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 28, bottom: 4, left: 0 }}
            barSize={14}
          >
            <CartesianGrid horizontal={false} stroke={theme.border} />
            <XAxis
              type="number"
              domain={[0, 5]}
              ticks={[0, 1, 2, 3, 4, 5]}
              tick={{ fill: theme.muted, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={124}
              tick={{ fill: theme.muted, fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              interval={0}
              tickFormatter={(name) => (name.length > 18 ? `${name.slice(0, 17)}…` : name)}
            />
            <Tooltip
              cursor={{ fill: theme.secondary }}
              contentStyle={{
                background: theme.card,
                border: `1px solid ${theme.border}`,
                borderRadius: 12,
                fontSize: 12,
                color: theme.foreground,
              }}
              labelStyle={{ color: theme.foreground, fontWeight: 600, marginBottom: 4 }}
              itemStyle={{ color: theme.muted }}
              formatter={(value, _key, item) => [
                `${Number(value).toFixed(1)} ★ · ${item.payload.reviews} review${
                  item.payload.reviews === 1 ? "" : "s"
                }`,
                item.payload.specialization,
              ]}
            />
            <Bar dataKey="rating" fill={theme.colors[0]} radius={[0, 4, 4, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <ul className="sr-only">
        {data.map((doctor) => (
          <li key={doctor.name}>
            {doctor.name}: {doctor.rating.toFixed(1)} out of 5 from {doctor.reviews} reviews
          </li>
        ))}
      </ul>

      {rated.length < doctors.length ? (
        <p className="mt-3 text-xs text-muted-foreground">
          {doctors.length - rated.length} verified doctor
          {doctors.length - rated.length === 1 ? " has" : "s have"} no reviews yet and are not
          plotted.
        </p>
      ) : null}
    </>
  );
}

function StatusSplit({ stats, theme }) {
  const slices = [
    { name: "Pending", value: stats.pendingAppointments, color: theme.colors[2] },
    { name: "Accepted", value: stats.acceptedAppointments, color: theme.colors[1] },
    { name: "Completed", value: stats.completedAppointments, color: theme.colors[0] },
    { name: "Rejected", value: stats.rejectedAppointments, color: theme.colors[4] },
    { name: "Cancelled", value: stats.cancelledAppointments, color: theme.colors[3] },
  ];
  const data = slices.filter((slice) => slice.value > 0);

  if (!data.length) {
    return (
      <EmptyState icon={BarChart3} title="No appointments yet">
        The status split appears once patients start booking consultations.
      </EmptyState>
    );
  }

  return (
    <>
      <div
        role="img"
        aria-label={`Appointment status split across ${stats.totalAppointments} appointments`}
        className="min-w-0"
      >
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={58}
              outerRadius={92}
              paddingAngle={2}
              stroke={theme.card}
              strokeWidth={2}
              isAnimationActive={false}
            >
              {data.map((slice) => (
                <Cell key={slice.name} fill={slice.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: theme.card,
                border: `1px solid ${theme.border}`,
                borderRadius: 12,
                fontSize: 12,
                color: theme.foreground,
              }}
              labelStyle={{ color: theme.foreground, fontWeight: 600 }}
              itemStyle={{ color: theme.muted }}
              formatter={(value, name) => [`${value} appointments`, name]}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="mt-3 grid gap-1.5 text-sm">
        {slices.map((slice) => (
          <li key={slice.name} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: slice.color }}
              />
              {slice.name}
            </span>
            <span className="font-semibold tabular-nums text-foreground">{slice.value}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function AnalyticsPanel() {
  const { token } = useAuth();
  const theme = useChartTheme();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/stats/admin", { token });
      setStats(res.data);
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
        title="Analytics"
        subtitle="How verified doctors are rated and where appointments end up. Figures refresh on every visit."
      />

      {error && (
        <div className="mb-5">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}

      {loading || !stats || !theme ? (
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]" aria-busy="true">
          <div className="h-80 animate-pulse rounded-xl border border-border bg-secondary/60" />
          <div className="h-80 animate-pulse rounded-xl border border-border bg-secondary/60" />
        </div>
      ) : (
        <>
          <dl className="mb-5 grid gap-4 sm:grid-cols-3">
            {[
              ["Appointments", stats.totalAppointments],
              ["Reviews", stats.totalReviews],
              ["Revenue", formatFee(stats.totalRevenue)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-border bg-card p-5">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {label}
                </dt>
                <dd className="mt-1.5 font-display text-xl font-semibold tabular-nums text-foreground">
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="grid items-start gap-4 lg:grid-cols-[1.2fr_1fr]">
            <section
              aria-labelledby="performance-heading"
              className="min-w-0 rounded-xl border border-border bg-card p-5"
            >
              <h2
                id="performance-heading"
                className="font-display text-base font-semibold text-foreground"
              >
                Doctor performance
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Average patient rating, highest first.
              </p>
              <div className="mt-4">
                <DoctorPerformance doctors={stats.doctorPerformance ?? []} theme={theme} />
              </div>
            </section>

            <section
              aria-labelledby="split-heading"
              className="min-w-0 rounded-xl border border-border bg-card p-5"
            >
              <h2 id="split-heading" className="font-display text-base font-semibold text-foreground">
                Appointment status
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Every booking by its current state.
              </p>
              <div className="mt-4">
                <StatusSplit stats={stats} theme={theme} />
              </div>
            </section>
          </div>
        </>
      )}
    </>
  );
}

export default function AnalyticsPage() {
  return (
    <ProtectedRoute roles={["admin"]}>
      <AnalyticsPanel />
    </ProtectedRoute>
  );
}