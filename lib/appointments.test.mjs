import assert from "node:assert/strict";
import test from "node:test";
import { canPay, canReview, dayNameOf, formatDay, slotsForDate } from "./appointments.js";

test("dayNameOf matches the backend UTC weekday lookup", () => {
  assert.equal(dayNameOf("2026-11-08"), "Sun");
  assert.equal(dayNameOf("2026-11-09"), "Mon");
  assert.equal(dayNameOf("2026-01-01"), "Thu");
  assert.equal(dayNameOf("bad"), null);
  assert.equal(dayNameOf(undefined), null);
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