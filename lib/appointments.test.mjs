import assert from "node:assert/strict";
import test from "node:test";
import {
  calendarMonth,
  canPay,
  canReview,
  dayNameOf,
  formatDay,
  isBookableDate,
  slotsForDate,
} from "./appointments.js";

const TODAY = "2027-01-12"; // Tuesday
const doctor = { availableDays: ["Sat", "Tue"], availableSlots: ["10:00 AM"] };

test("dayNameOf matches the backend UTC weekday lookup", () => {
  assert.equal(dayNameOf("2026-11-08"), "Sun");
  assert.equal(dayNameOf("2026-11-09"), "Mon");
  assert.equal(dayNameOf("2026-01-01"), "Thu");
  assert.equal(dayNameOf("bad"), null);
  assert.equal(dayNameOf(undefined), null);
});

test("dayNameOf rejects impossible calendar dates", () => {
  assert.equal(dayNameOf("2027-02-30"), null);
  assert.equal(dayNameOf("2027-1-5"), null);
  assert.equal(dayNameOf("2027-13-01"), null);
  // Malformed input is rejected instead of throwing a RangeError.
  assert.equal(dayNameOf("2027-02-1e8"), null);
  assert.equal(dayNameOf("2027-02-29T00:00:00Z"), null);
  assert.equal(dayNameOf("0004-13-01"), null);
});

test("dayNameOf keeps the UTC year instead of shifting centuries", () => {
  const iso = "0004-02-29";
  const expected = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][
    new Date(`${iso}T00:00:00Z`).getUTCDay()
  ];
  assert.equal(dayNameOf(iso), expected);
});

test("formatDay renders the same weekday as the API validated", () => {
  assert.equal(formatDay("2026-11-08"), "Sun 8 Nov");
});

test("slotsForDate only offers slots on days the doctor works", () => {
  const doctor = { availableDays: ["Sun", "Mon"], availableSlots: ["10:00 AM"] };
  assert.deepEqual(slotsForDate(doctor, "2026-11-08"), ["10:00 AM"]);
  assert.deepEqual(slotsForDate(doctor, "2026-11-10"), []);
  assert.deepEqual(slotsForDate(null, "2026-11-08"), []);
});

test("slotsForDate drops today's slots once their time has passed", () => {
  const doctor = {
    availableDays: ["Tue"],
    availableSlots: ["08:00 AM", "11:30 AM", "12:00 PM", "06:00 PM", "06:11 PM", "06:12 PM"],
  };
  const at = (h, m) => new Date(2026, 11, 1, h, m);

  // 18:11 on the day itself: the 8 AM and 6 PM slots are both gone.
  assert.deepEqual(slotsForDate(doctor, TODAY, TODAY, at(18, 11)), ["06:12 PM"]);
  // Noon is the boundary: a slot at the current minute has already started.
  assert.deepEqual(slotsForDate(doctor, TODAY, TODAY, at(11, 30)), ["12:00 PM", "06:00 PM", "06:11 PM", "06:12 PM"]);
  // Any other day keeps every slot regardless of the clock.
  assert.equal(slotsForDate(doctor, "2027-01-19", TODAY, at(23, 59)).length, 6);
  // Midnight: nothing has passed yet.
  assert.equal(slotsForDate(doctor, TODAY, TODAY, at(0, 0)).length, 6);
});

test("isBookableDate greys today out once every slot has passed", () => {
  const todayOnly = { availableDays: ["Tue"], availableSlots: ["08:00 AM", "06:00 PM"] };
  assert.equal(isBookableDate(todayOnly, TODAY, TODAY, new Date(2026, 11, 1, 18, 11)), false);
  assert.equal(isBookableDate(todayOnly, TODAY, TODAY, new Date(2026, 11, 1, 8, 30)), true);
});

test("pay and review gates follow the backend rules", () => {
  assert.equal(canPay({ appointmentStatus: "pending", paymentStatus: "unpaid" }), true);
  assert.equal(canPay({ appointmentStatus: "accepted", paymentStatus: "paid" }), false);
  assert.equal(canPay({ appointmentStatus: "cancelled", paymentStatus: "unpaid" }), false);
  assert.equal(canReview({ appointmentStatus: "completed", paymentStatus: "paid" }), true);
  assert.equal(canReview({ appointmentStatus: "completed", paymentStatus: "unpaid" }), false);
});
test("calendarMonth pads a leap February into Sunday-first weeks", () => {
  const cells = calendarMonth("2028-02");
  assert.equal(cells.length % 7, 0);
  // 1 Feb 2028 is a Tuesday, so it sits at index 2.
  assert.deepEqual(cells.slice(0, 3), [null, null, "2028-02-01"]);
  assert.equal(cells.filter(Boolean).length, 29);
  assert.ok(cells.includes("2028-02-29"));
  assert.equal(cells.at(-1), null);
});

test("calendarMonth rolls over month and year boundaries", () => {
  assert.equal(calendarMonth("2027-12").filter(Boolean).at(-1), "2027-12-31");
  assert.equal(calendarMonth("2028-01").filter(Boolean)[0], "2028-01-01");
  assert.deepEqual(calendarMonth("2027-02-30"), []);
  assert.deepEqual(calendarMonth("bad"), []);
});

test("calendarMonth keeps early years out of the 1900s", () => {
  const cells = calendarMonth("0004-02");
  assert.ok(cells.includes("0004-02-29"));
  assert.equal(cells.filter(Boolean).at(-1), "0004-02-29");
  assert.ok(cells.every((date) => date === null || date.startsWith("0004-02")));
});

test("isBookableDate follows the API date rules", () => {
  // A fixed morning clock for TODAY: a slot at 10:00 AM is still ahead of it,
  // so the date rules are tested without the new same-day clock rule in the way.
  const morning = new Date(2026, 11, 1, 9, 0);
  assert.equal(isBookableDate(doctor, "2027-01-16", TODAY, morning), true, "working Saturday");
  assert.equal(isBookableDate(doctor, "2027-01-12", TODAY, morning), true, "today, slot still ahead");
  assert.equal(isBookableDate(doctor, "2027-01-17", TODAY, morning), false, "unscheduled Sunday");
  assert.equal(isBookableDate(doctor, "2027-01-11", TODAY, morning), false, "past working day");
  assert.equal(isBookableDate(doctor, "2027-02-30", TODAY, morning), false, "impossible date");
  assert.equal(
    isBookableDate({ availableDays: ["Sat"], availableSlots: [] }, "2027-01-16", TODAY, morning),
    false,
    "no offered slots"
  );
});
