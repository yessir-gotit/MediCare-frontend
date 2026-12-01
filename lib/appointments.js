// Booking date helpers. The API stores dates as YYYY-MM-DD strings and
// validates the weekday in UTC, so everything here stays in UTC too.
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Parsing goes through the canonical UTC ISO string, like the backend, so
// impossible days and numeric-year gaps are rejected instead of normalized.
function utcDate(dateStr) {
  if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const date = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  if (date.toISOString().slice(0, 10) !== dateStr) return null;
  return date;
}

export function dayNameOf(dateStr) {
  const date = utcDate(dateStr);
  return date ? DAY_NAMES[date.getUTCDay()] : null;
}

export function formatDay(dateStr) {
  const date = utcDate(dateStr);
  if (!date) return dateStr ?? "";
  return date.toLocaleDateString("en-GB", {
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
  const [, m] = String(month ?? "").split("-").map(Number);
  if (!/^\d{4}-\d{2}$/.test(month) || m < 1 || m > 12) return [];
  // Build from UTC ISO strings and UTC setters so years 00-99 keep their century.
  const first = new Date(`${month}-01T00:00:00Z`);
  if (Number.isNaN(first.getTime()) || first.toISOString().slice(0, 7) !== month) return [];
  const end = new Date(first);
  end.setUTCMonth(end.getUTCMonth() + 1, 0);
  const cells = Array(first.getUTCDay()).fill(null);
  for (let day = 1; day <= end.getUTCDate(); day += 1) {
    const cell = new Date(first);
    cell.setUTCDate(day);
    cells.push(cell.toISOString().slice(0, 10));
  }
  while (cells.length % 7) cells.push(null);
  return cells;
}

// "08:00 AM" / "06:00 PM" as minutes since local midnight; null if unparseable.
function slotMinutes(slot) {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(String(slot ?? "").trim());
  if (!match) return null;
  const hour = Number(match[1]) % 12;
  return hour * 60 + Number(match[2]) + (/^pm$/i.test(match[3]) ? 12 * 60 : 0);
}

// Mirrors the API guard: canonical date, not in the past, and a worked weekday.
export function isBookableDate(doctor, dateStr, today = todayISO(), now = new Date()) {
  if (!utcDate(dateStr) || dateStr < today) return false;
  return slotsForDate(doctor, dateStr, today, now).length > 0;
}

// Slots a doctor offers on that weekday; empty when the day is not worked.
// On today itself, slots whose time has already passed are dropped: the date
// comparison alone would keep a whole past evening bookable.
export function slotsForDate(doctor, dateStr, today = todayISO(), now = new Date()) {
  const day = dayNameOf(dateStr);
  if (!day || !doctor?.availableDays?.includes(day)) return [];
  const slots = doctor.availableSlots ?? [];
  if (dateStr !== today) return slots;
  const passed = now.getHours() * 60 + now.getMinutes();
  return slots.filter((slot) => {
    const minutes = slotMinutes(slot);
    return minutes === null || minutes > passed;
  });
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