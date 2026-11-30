// node --test frontend/e2e/prescriptions-and-booking.spec.mjs
//
// Full browser flow against local demo instances only. Boots an isolated
// in-memory MongoDB (database name must start with medicare_test_), the backend
// on :5000 and the built frontend on :3000, then drives real Chromium.
//
// Optional TEST_MONGODB_URI must be loopback and use a medicare_test_* database;
// without it a throwaway mongodb-memory-server instance is used.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { createRequire } from "node:module";

const requireBackend = createRequire(new URL("../../backend/package.json", import.meta.url));
const { chromium } = requireBackend("playwright");
const bcrypt = requireBackend("bcryptjs");
const { MongoMemoryServer } = requireBackend("mongodb-memory-server");
const mongoose = requireBackend("mongoose");
const User = requireBackend("./src/models/User");
const Doctor = requireBackend("./src/models/Doctor");
const Appointment = requireBackend("./src/models/Appointment");
const Prescription = requireBackend("./src/models/Prescription");

const BACKEND_URL = "http://localhost:5000";
const FRONTEND_URL = "http://localhost:3000";
const APT = `${FRONTEND_URL}/dashboard/appointments`;
const RX_PAGE = `${FRONTEND_URL}/dashboard/prescriptions`;
const PASSWORD = "E2ePass!1";
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const mail = (who) => `${who}@e2e.medicare.test`;
const utcDate = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);
const today = () => new Date(`${utcDate(new Date())}T00:00:00Z`);
const todayDay = () => WEEKDAYS[new Date().getUTCDay()];

// Calendar cells carry the full UTC date as their accessible name.
const dayLabel = (date) =>
  date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

// Short date used in the reschedule header ("Sat 16 Jan").
const shortDay = (date) =>
  date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

const monthLabel = (date) =>
  date.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

// Ordered YYYY-MM key so months can be compared rather than only stepped forward.
const monthKey = (date) =>
  `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;

// Calendar cells are matched by date label only, whatever the availability suffix.
const dateGroup = (page) => page.getByRole("group", { name: "Date" });
const dayCell = (page, date) => dateGroup(page).getByRole("button", { name: dayLabel(date) });
const monthHeading = (page, month) => page.getByText(monthLabel(month), { exact: true });

async function displayedMonth(page) {
  const labels = await page.getByRole("heading").allTextContents();
  const shown = labels.map((t) => t.trim()).find((t) => /^[A-Z][a-z]+ \d{4}$/.test(t));
  if (!shown) throw new Error("no month heading on screen");
  const [name, year] = shown.split(" ");
  return { key: `${year}-${String(MONTH_NAMES.indexOf(name) + 1).padStart(2, "0")}`, label: shown };
}

async function openMonth(page, date) {
  const target = monthKey(date);
  for (let i = 0; i < 14; i += 1) {
    const shown = await displayedMonth(page);
    if (shown.key === target) return;
    const control = page.getByRole("button", {
      name: shown.key < target ? "Next month" : "Previous month",
    });
    if (await control.isDisabled()) break;
    await control.click();
  }
  const shown = await displayedMonth(page);
  throw new Error(`could not open ${monthLabel(date)} (stuck on ${shown.label})`);
}

// Last working day (Tue/Sat) strictly before `before`, inside the same UTC month.
function lastWorkingDayBefore(before) {
  const monthStart = new Date(`${utcDate(before).slice(0, 8)}01T00:00:00Z`);
  for (let i = 1; i <= 31; i += 1) {
    const d = addDays(before, -i);
    if (d < monthStart) break;
    if (["Tue", "Sat"].includes(WEEKDAYS[d.getUTCDay()])) return d;
  }
  throw new Error("no past working day in the month");
}

// Next date with that weekday that is at least one day ahead.
function nextWeekday(wanted) {
  for (let i = 1; i <= 14; i += 1) {
    const d = addDays(today(), i);
    if (WEEKDAYS[d.getUTCDay()] === wanted) return d;
  }
  throw new Error(`no ${wanted} within two weeks`);
}

function pickPortFree(url) {
  return fetch(url)
    .then(() => true)
    .catch(() => false);
}

async function waitFor(url, label) {
  for (let i = 0; i < 120; i += 1) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`${label} did not start at ${url}`);
}

function assertTestDatabase(uri) {
  const { hostname, pathname } = new URL(uri);
  if (!["127.0.0.1", "localhost", "::1"].includes(hostname))
    throw new Error("TEST_MONGODB_URI must point at loopback");
  if (!pathname.slice(1).startsWith("medicare_test_"))
    throw new Error("TEST_MONGODB_URI database name must start with medicare_test_");
}

let mongod;
let backend;
let frontend;
let browser;
let dbUri;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rx-e2e-"));

const fixtures = {};

async function seed() {
  await mongoose.connect(dbUri);
  const users = {};
  for (const [key, role] of [
    ["patient", "patient"],
    ["otherPatient", "patient"],
    ["doctor", "doctor"],
    ["admin", "admin"],
  ]) {
    users[key] = await User.create({
      name: `E2E ${key}`,
      email: mail(key),
      passwordHash: await bcrypt.hash(PASSWORD, 4),
      role,
      status: "active",
    });
  }

  const bookingDoctor = await Doctor.create({
    userId: users.doctor._id,
    doctorName: "Dr. E2E Booking",
    email: users.doctor.email,
    specialization: "Internal Medicine",
    qualifications: "MBBS",
    experience: 5,
    consultationFee: 500,
    hospitalName: "E2E Clinic",
    // Saturday is worked, Sunday never is. Today is deliberately not worked here
    // so the today-enabled case needs its own doctor and Sunday stays disabled.
    availableDays: ["Tue", "Sat"],
    availableSlots: ["10:00 AM", "11:00 AM"],
    verificationStatus: "verified",
  });
  const todayDoctor = await Doctor.create({
    userId: (await User.create({
      name: "E2E Today Doctor",
      email: mail("todaydoctor"),
      passwordHash: await bcrypt.hash(PASSWORD, 4),
      role: "doctor",
      status: "active",
    }))._id,
    doctorName: "Dr. E2E Today",
    email: mail("todaydoctor"),
    specialization: "Dermatology",
    qualifications: "MBBS",
    experience: 3,
    consultationFee: 400,
    hospitalName: "E2E Skin Clinic",
    availableDays: [todayDay()],
    availableSlots: ["09:30 AM"],
    verificationStatus: "verified",
  });

  const visitWithoutRx = await Appointment.create({
    patientId: users.patient._id,
    doctorId: bookingDoctor._id,
    // Far enough out that it can never collide with the reschedule target slot.
    appointmentDate: utcDate(addDays(nextWeekday("Sat"), 21)),
    appointmentTime: "11:00 AM",
    appointmentStatus: "accepted",
    paymentStatus: "paid",
  });
  const visitWithRx = await Appointment.create({
    patientId: users.patient._id,
    doctorId: bookingDoctor._id,
    appointmentDate: utcDate(addDays(today(), 20)),
    appointmentTime: "10:00 AM",
    appointmentStatus: "completed",
    paymentStatus: "paid",
  });
  const priorRx = await Prescription.create({
    doctorId: bookingDoctor._id,
    patientId: users.patient._id,
    appointmentId: visitWithRx._id,
    diagnosis: "Prior diagnosis kept as-is",
    medications: [
      { name: "LegacyMed E2E", dosage: "5 mg", frequency: "Once daily", duration: "3 days" },
    ],
  });
  // An issue instant whose UTC date is already the next day west of Greenwich.
  await Prescription.collection.updateOne(
    { _id: priorRx._id },
    { $set: { createdAt: new Date("2020-01-15T00:30:00.000Z") } }
  );

  Object.assign(fixtures, { users, bookingDoctor, todayDoctor, visitWithoutRx, priorRx });
  await mongoose.disconnect();
}

async function apiLogin(email) {
  const res = await fetch(`${BACKEND_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: PASSWORD }),
  });
  assert.equal(res.status, 200, "fixture login works");
  return (await res.json()).token;
}

async function signIn(email, options = {}) {
  const context = await browser.newContext({ acceptDownloads: true, ...options });
  const page = await context.newPage();
  await page.goto(`${FRONTEND_URL}/login`);
  await page.getByLabel("Email").fill(email);
  await page.locator("#password").fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL(/\/dashboard/);
  return { context, page };
}

// Set by the booking scenario: the visit the reschedule scenario moves.
const bookedVisit = { id: null, day: null };

// The suite must never reach a real payment provider, whatever the parent
// environment or .env files say.
const NO_PAYMENTS = {
  STRIPE_SECRET_KEY: "",
  STRIPE_WEBHOOK_SECRET: "",
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: "",
};

test.before(async () => {
  if (await pickPortFree(`${BACKEND_URL}/health`)) throw new Error("port 5000 is already in use");
  if (await pickPortFree(FRONTEND_URL)) throw new Error("port 3000 is already in use");

  if (process.env.TEST_MONGODB_URI) {
    assertTestDatabase(process.env.TEST_MONGODB_URI);
    dbUri = process.env.TEST_MONGODB_URI;
  } else {
    const dbName = `medicare_test_e2e_${Date.now()}`;
    mongod = await MongoMemoryServer.create({ instance: { dbName } });
    dbUri = `${mongod.getUri()}${dbName}`;
    assertTestDatabase(dbUri);
  }
  await seed();

  backend = spawn("node", ["src/server.js"], {
    cwd: new URL("../../backend", import.meta.url).pathname,
    env: {
      ...process.env,
      NODE_ENV: "test",
      PORT: "5000",
      MONGODB_URI: dbUri,
      JWT_SECRET: "e2e-secret",
      CLIENT_URL: FRONTEND_URL,
      STRIPE_SECRET_KEY: NO_PAYMENTS.STRIPE_SECRET_KEY,
      STRIPE_WEBHOOK_SECRET: NO_PAYMENTS.STRIPE_WEBHOOK_SECRET,
    },
    stdio: "ignore",
  });
  await waitFor(`${BACKEND_URL}/health`, "backend");

  if (!process.env.E2E_SKIP_BUILD) {
    execFileSync("npm", ["run", "build"], {
      cwd: new URL("..", import.meta.url).pathname,
      env: {
        ...process.env,
        NEXT_PUBLIC_API_URL: `${BACKEND_URL}/api/v1`,
        NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: NO_PAYMENTS.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
      },
      stdio: "ignore",
    });
  }
  frontend = spawn("npm", ["run", "start", "--", "-p", "3000"], {
    cwd: new URL("..", import.meta.url).pathname,
    env: { ...process.env, NEXT_PUBLIC_API_URL: `${BACKEND_URL}/api/v1` },
    stdio: "ignore",
  });
  await waitFor(FRONTEND_URL, "frontend");

  browser = await chromium.launch({ chromiumSandbox: true });
});

test.after(async () => {
  if (browser) await browser.close();
  for (const child of [frontend, backend]) {
    if (child && !child.killed) child.kill("SIGTERM");
  }
  await mongoose.disconnect().catch(() => {});
  if (mongod) await mongod.stop();
  fs.rmSync(dir, { recursive: true, force: true });
});

test("the date group describes its own error and the month is a heading", async () => {
  const { context, page } = await signIn(mail("patient"));
  try {
    await page.goto(`${APT}/new?doctor=${fixtures.bookingDoctor._id}`);
    await page.getByText("Dr. E2E Booking").first().waitFor();
    await page.getByRole("button", { name: "Request appointment" }).click();

    const group = dateGroup(page);
    await group.waitFor();
    // No date or time picked: the date error belongs to the calendar group only.
    const describedBy = (await group.getAttribute("aria-describedby")) ?? "";
    assert.match(describedBy, /date-error/, "group describes the date error");
    assert.equal(await page.locator(`#${describedBy.split(" ").pop()}`).textContent(), "Pick a date");
    assert.equal(await page.getByText("Pick a date", { exact: true }).count(), 1);
    assert.equal(await page.getByText("Pick a slot", { exact: true }).count(), 1, "slot error appears once");

    // The displayed month is a heading and day labels are complete dates.
    assert.equal(await page.getByRole("heading", { name: monthLabel(today()), exact: true }).count(), 1);
    const cell = dateGroup(page).getByRole("button", { name: new RegExp(`${today().getUTCFullYear()}$`) });
    assert.ok((await cell.count()) > 0, "day labels include the year");
  } finally {
    await context.close();
  }
});

test("the calendar disables past and non-working days and books a working Saturday", async () => {
  const saturday = nextWeekday("Sat");
  const sunday = nextWeekday("Sun");
  const { context, page } = await signIn(mail("patient"));
  try {
    // No route leaving the browser may create a payment intent, even against a
    // build that still carries a publishable key (E2E_SKIP_BUILD=1).
    let intentRequests = 0;
    await page.route("**/api/v1/payments/**", (route) => {
      if (route.request().url().includes("/payments/create-intent")) intentRequests += 1;
      return route.abort();
    });
    await page.goto(`${APT}/new?doctor=${fixtures.bookingDoctor._id}`);
    await page.getByText("Dr. E2E Booking").first().waitFor();

    // Previous is blocked on the current month.
    assert.equal(await page.getByRole("button", { name: "Previous month" }).isDisabled(), true);

    // The working Saturday is enabled and selectable.
    await openMonth(page, saturday);
    const sat = dayCell(page, saturday);
    assert.equal(await sat.count(), 1, "working Saturday is present");
    assert.equal(await sat.isEnabled(), true, "working Saturday is selectable");
    assert.equal(await sat.getAttribute("aria-pressed"), "false");
    await sat.click();
    assert.equal(await sat.getAttribute("aria-pressed"), "true");

    // The unscheduled Sunday is present in its own month and disabled.
    await openMonth(page, sunday);
    assert.equal(await dayCell(page, sunday).count(), 1, "Sunday cell exists");
    assert.equal(await dayCell(page, sunday).isDisabled(), true, "Sunday is not worked");

    await page.getByLabel("Time").selectOption("10:00 AM");
    await page.getByRole("button", { name: "Request appointment" }).click();
    await page.getByText("Slot reserved").first().waitFor();
    assert.match(page.url(), /appointments\/new/);

    // Remember this visit so the reschedule test can target exactly this record.
    const token = await page.evaluate(() => window.localStorage.getItem("medicare.token"));
    const res = await fetch(`${BACKEND_URL}/api/v1/appointments/mine?limit=100`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const { data } = await res.json();
    const booked = data.find(
      (a) => a.appointmentDate === utcDate(saturday) && a.appointmentTime === "10:00 AM"
    );
    assert.ok(booked, "the Saturday booking was created");
    assert.equal(booked.paymentStatus, "unpaid", "the booking stays unpaid");
    assert.equal(booked.stripePaymentIntentId, undefined, "no payment intent was recorded");
    assert.equal(intentRequests, 0, "the booking never asked for a payment intent");
    bookedVisit.id = booked._id;
    bookedVisit.day = saturday;
  } finally {
    await context.close();
  }
});

test("a past working day is disabled when the browser clock sits mid-month", async () => {
  const { context, page } = await signIn(mail("patient"));
  try {
    await page.goto(`${APT}/new?doctor=${fixtures.bookingDoctor._id}`);
    await page.getByText("Dr. E2E Booking").first().waitFor();

    // Freeze mid-month so a working day strictly before today is always on screen.
    const monthStart = new Date(`${utcDate(today()).slice(0, 8)}01T00:00:00Z`);
    const midMonth = addDays(monthStart, 15);
    const past = lastWorkingDayBefore(midMonth);
    await page.clock.setFixedTime(midMonth.getTime());
    // Force a client re-render so the app recomputes "today" from the frozen clock,
    // and prove navigation works in both directions across a month boundary.
    const nextMonth = new Date(Date.UTC(midMonth.getUTCFullYear(), midMonth.getUTCMonth() + 1, 1));
    await openMonth(page, nextMonth);
    await openMonth(page, midMonth);

    assert.equal(await page.getByRole("button", { name: "Previous month" }).isDisabled(), true);
    assert.equal(await monthHeading(page, midMonth).count(), 1, "current month is shown");
    const cell = dayCell(page, past);
    assert.equal(await cell.count(), 1, `past working day ${utcDate(past)} is on screen`);
    assert.equal(await cell.isDisabled(), true, "past working day is disabled");
  } finally {
    await context.close();
  }
});

test("today is selectable when the doctor works today", async () => {
  const { context, page } = await signIn(mail("patient"));
  try {
    await page.goto(`${APT}/new?doctor=${fixtures.todayDoctor._id}`);
    await page.getByText("Dr. E2E Today").first().waitFor();
    const button = dayCell(page, today());
    assert.equal(await page.getByText("Dr. E2E Today").first().isVisible(), true);
    await openMonth(page, today());
    await button.waitFor();
    assert.equal(await button.isEnabled(), true, "today is bookable when worked");
  } finally {
    await context.close();
  }
});

test("an occupied slot still returns 409 from the API", async () => {
  const token = await apiLogin(mail("patient"));
  const saturday = nextWeekday("Sat");
  const body = {
    doctorId: fixtures.bookingDoctor._id.toString(),
    appointmentDate: utcDate(saturday),
    appointmentTime: "11:00 AM",
  };
  const res = await fetch(`${BACKEND_URL}/api/v1/appointments`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  assert.equal(res.status, 201);
  const clash = await fetch(`${BACKEND_URL}/api/v1/appointments`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  assert.equal(clash.status, 409);
  assert.equal((await clash.json()).message, "This slot is already booked");
});

test("the doctor publishes a prescription the patient downloads as a real PDF", async () => {
  const doctor = await signIn(mail("doctor"));
  try {
    await doctor.page.goto(RX_PAGE);
    await doctor.page.getByRole("heading", { name: "Prescriptions" }).waitFor();
    const published = doctor.page.getByRole("button", { name: "Publish prescription" });
    await published.waitFor();

    await doctor.page.getByLabel("Visit").selectOption(fixtures.visitWithoutRx._id.toString());
    await doctor.page.getByLabel("Diagnosis").fill("E2E seasonal allergy");
    await doctor.page.getByLabel("Medicine").first().fill("MedOne E2E");
    await doctor.page.getByLabel("Dosage").first().fill("10 mg");
    await doctor.page.getByLabel("Frequency").first().fill("Once daily");
    await doctor.page.getByLabel("Duration").first().fill("5 days");

    await doctor.page.getByRole("button", { name: "Add medication" }).click();
    await doctor.page.getByLabel("Medicine").nth(1).fill("MedTwo E2E");
    await doctor.page.getByLabel("Dosage").nth(1).fill("5 mg");
    await doctor.page.getByLabel("Frequency").nth(1).fill("Twice daily");
    await doctor.page.getByLabel("Duration").nth(1).fill("3 days");

    await published.click();
    await doctor.page.getByText("Prescription published").first().waitFor();
  } finally {
    await doctor.context.close();
  }

  // West of Greenwich the issue instant is already the previous local day.
  const { context, page } = await signIn(mail("patient"), { timezoneId: "America/Los_Angeles" });
  try {
    await page.getByRole("link", { name: "Prescriptions" }).first().click();
    await page.waitForURL(/\/dashboard\/prescriptions/);
    // The record that existed before this change is listed without any migration.
    await page.getByText("Prior diagnosis kept as-is").waitFor();
    await page.getByText("E2E seasonal allergy").waitFor();
    // The list agrees with the PDF, which prints the UTC issue date.
    await page.getByText("issued 15 Jan 2020").first().waitFor();
    const buttons = page.getByRole("button", { name: "Download PDF" });
    assert.equal(await buttons.count(), 2);

    // A busy renderer is reported and the button becomes usable again.
    await page.route("**/api/v1/prescriptions/*/pdf", (route) =>
      route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ success: false, message: "PDF generation is busy. Try again shortly." }),
      })
    );
    await buttons.first().click();
    await page.getByText("PDF generation is busy. Try again shortly.").first().waitFor();
    assert.equal(await buttons.first().isEnabled(), true, "retry stays possible");
    await page.unroute("**/api/v1/prescriptions/*/pdf");

    const [download] = await Promise.all([page.waitForEvent("download"), buttons.first().click()]);
    assert.match(download.suggestedFilename(), /^prescription-[0-9a-f]{24}\.pdf$/);
    const file = path.join(dir, "downloaded.pdf");
    await download.saveAs(file);
    assert.equal(fs.readFileSync(file).subarray(0, 5).toString(), "%PDF-");
    const text = execFileSync("pdftotext", [file, "-"], { encoding: "utf8" });
    for (const expected of ["Prescription", "E2E patient", "MedOne E2E", "MedTwo E2E", "E2E seasonal allergy"])
      assert.ok(text.includes(expected), `PDF text is missing ${expected}`);
    // The pre-existing record downloads too.
    const [legacy] = await Promise.all([page.waitForEvent("download"), buttons.nth(1).click()]);
    const legacyFile = path.join(dir, "legacy.pdf");
    await legacy.saveAs(legacyFile);
    const legacyText = execFileSync("pdftotext", [legacyFile, "-"], { encoding: "utf8" });
    assert.ok(legacyText.includes("LegacyMed E2E"));
    assert.ok(legacyText.includes("15 Jan 2020"), `PDF issue date is not the UTC day: ${legacyText}`);
  } finally {
    await context.close();
  }
});

test("signed-out and admin users get no patient download UI", async () => {
  const anon = await browser.newContext();
  const anonPage = await anon.newPage();
  await anonPage.goto(RX_PAGE);
  await anonPage.waitForURL(/\/login/);
  assert.equal(await anonPage.getByRole("button", { name: "Download PDF" }).count(), 0);
  await anon.close();

  const { context, page } = await signIn(mail("admin"));
  try {
    await page.goto(RX_PAGE);
    await page.getByText("Prescriptions are private").waitFor();
    assert.equal(await page.getByRole("button", { name: "Download PDF" }).count(), 0);
  } finally {
    await context.close();
  }
});

test("the reschedule calendar moves a known visit to another offered day and time", async () => {
  assert.ok(bookedVisit.id, "the booking scenario saved the visit id");
  const saturday = addDays(nextWeekday("Sat"), 7);
  const { context, page } = await signIn(mail("patient"));
  try {
    await page.goto(`${APT}/reschedule?id=${bookedVisit.id}`);
    await page.getByRole("heading", { name: "Reschedule appointment" }).waitFor();
    // The current visit stays visible in the header while the new slot starts blank.
    const currentSlot = page.getByText(/currently/).first();
    await currentSlot.waitFor();
    const currentText = await currentSlot.textContent();
    assert.ok(currentText.includes(shortDay(bookedVisit.day)), "current visit date is shown");
    assert.ok(currentText.includes("10:00 AM"), "current visit time is shown");
    assert.equal(await page.getByLabel("Time").inputValue(), "");
    assert.equal(await page.getByLabel("Time").isDisabled(), true, "time starts disabled");
    assert.equal(await dateGroup(page).getByRole("button", { pressed: true }).count(), 0, "no day selected");

    // The shared calendar rules apply before the move: the Sunday is not worked.
    const sunday = nextWeekday("Sun");
    await openMonth(page, sunday);
    assert.equal(await dayCell(page, sunday).count(), 1, "Sunday cell exists");
    assert.equal(await dayCell(page, sunday).isDisabled(), true, "Sunday is not worked");

    await openMonth(page, saturday);
    // The accepted fixture must not sit on the slot we are about to move to.
    assert.notEqual(
      `${utcDate(saturday)} 11:00 AM`,
      `${fixtures.visitWithoutRx.appointmentDate} ${fixtures.visitWithoutRx.appointmentTime}`,
      "the move target is a free slot"
    );
    await dayCell(page, saturday).click();
    await page.getByLabel("Time").selectOption("11:00 AM");
    await page.getByRole("button", { name: "Move appointment" }).click();
    await page.waitForURL(APT);

    const token = await page.evaluate(() => window.localStorage.getItem("medicare.token"));
    const res = await fetch(`${BACKEND_URL}/api/v1/appointments/${bookedVisit.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(res.status, 200);
    const { data: moved } = await res.json();
    assert.equal(moved._id, bookedVisit.id, "same record moved");
    assert.equal(moved.appointmentDate, utcDate(saturday), "moved date persisted");
    assert.equal(moved.appointmentTime, "11:00 AM", "moved time persisted");
  } finally {
    await context.close();
  }
});

test("the calendar fits 390px and disabled days are not focusable", async () => {
  const { context, page } = await signIn(mail("patient"));
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${APT}/new?doctor=${fixtures.bookingDoctor._id}`);
    await page.getByText("Dr. E2E Booking").first().waitFor();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    assert.ok(overflow <= 0, `calendar overflows 390px by ${overflow}px`);

    // Disabled date cells are native disabled buttons: no tab stop, no activation.
    const dateCells = dateGroup(page).getByRole("button");
    const count = await dateCells.count();
    assert.ok(count > 0, "date cells exist");
    let disabledCount = 0;
    for (let i = 0; i < count; i += 1) {
      const cell = dateCells.nth(i);
      if (!(await cell.isDisabled())) continue;
      disabledCount += 1;
      assert.equal(await cell.evaluate((el) => el.disabled), true);
      await cell.evaluate((el) => el.focus());
      assert.equal(await cell.evaluate((el) => document.activeElement === el), false);
    }
    assert.ok(disabledCount > 0, "disabled dates exist and are not focusable");
  } finally {
    await context.close();
  }
});