// Booking date helpers. The API stores dates as YYYY-MM-DD strings and
// validates the weekday in UTC, so everything here stays in UTC too.
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function parts(dateStr) {
  const [y, m, d] = String(dateStr ?? "").split("-").map(Number);
  if (!y || !m || !d) return null;
  return [y, m, d];
}

export function dayNameOf(dateStr) {
  const p = parts(dateStr);
  if (!p) return null;
  return DAY_NAMES[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()];
}

export function formatDay(dateStr) {
  const p = parts(dateStr);
  if (!p) return dateStr ?? "";
  return new Date(Date.UTC(p[0], p[1] - 1, p[2])).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export function formatWhen(dateStr, time) {
  const day = formatDay(dateStr);
  return time ? `${day} · ${time}` : day;
}

export function todayISO() {
  const now = new Date();
  return now.toISOString().slice(0, 10);
}

// Slots a doctor offers on that weekday; empty when the day is not worked.
export function slotsForDate(doctor, dateStr) {
  const day = dayNameOf(dateStr);
  if (!day || !doctor?.availableDays?.includes(day)) return [];
  return doctor.availableSlots ?? [];
}

export function isOpenAppointment(appt) {
  return ["pending", "accepted"].includes(appt.appointmentStatus);
}

export function canPay(appt) {
  return isOpenAppointment(appt) && appt.paymentStatus !== "paid";
}

export function canReview(appt) {
  return appt.appointmentStatus === "completed" && appt.paymentStatus === "paid";
}