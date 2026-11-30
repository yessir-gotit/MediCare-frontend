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

test("isBookableDate follows the API date rules", () => {
  assert.equal(isBookableDate(doctor, "2027-01-16", TODAY), true, "working Saturday");
  assert.equal(isBookableDate(doctor, "2027-01-12", TODAY), true, "today");
  assert.equal(isBookableDate(doctor, "2027-01-17", TODAY), false, "unscheduled Sunday");
  assert.equal(isBookableDate(doctor, "2027-01-11", TODAY), false, "past working day");
  assert.equal(isBookableDate(doctor, "2027-02-30", TODAY), false, "impossible date");
  assert.equal(
    isBookableDate({ availableDays: ["Sat"], availableSlots: [] }, "2027-01-16", TODAY),
    false,
    "no offered slots"
  );
});
