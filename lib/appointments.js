// Booking date helpers. The API stores dates as YYYY-MM-DD strings and
// validates the weekday in UTC, so everything here stays in UTC too.
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function parts(dateStr) {
  const [y, m, d] = String(dateStr ?? "").split("-").map(Number);
  if (!y || !m || !d) return null;
  return [y, m, d];
}

// A normalized date like 2027-02-30 is not a real day, so it gets no name.
function utcDate(dateStr) {
  const p = parts(dateStr);
  if (!p) return null;
  const date = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
  if (date.toISOString().slice(0, 10) !== dateStr) return null;
  return date;
}

export function dayNameOf(dateStr) {
  const date = utcDate(dateStr);
  return date ? DAY_NAMES[date.getUTCDay()] : null;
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

// Sunday-first week cells for a canonical YYYY-MM month, padded with nulls.
export function calendarMonth(month) {
  const [y, m] = String(month ?? "").split("-").map(Number);
  if (!/^\d{4}-\d{2}$/.test(month) || m < 1 || m > 12) return [];
  const first = new Date(Date.UTC(y, m - 1, 1));
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells = Array(first.getUTCDay()).fill(null);
  for (let day = 1; day <= days; day += 1) {
    cells.push(new Date(Date.UTC(y, m - 1, day)).toISOString().slice(0, 10));
  }
  while (cells.length % 7) cells.push(null);
  return cells;
}

// Mirrors the API guard: canonical date, not in the past, and a worked weekday.
export function isBookableDate(doctor, dateStr, today = todayISO()) {
  if (!utcDate(dateStr) || dateStr < today) return false;
  return slotsForDate(doctor, dateStr).length > 0;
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