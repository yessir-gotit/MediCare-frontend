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

const mail = (who) => `${who}@e2e.medicare.test`;
const utcDate = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);
const today = () => new Date(`${utcDate(new Date())}T00:00:00Z`);
const todayDay = () => WEEKDAYS[new Date().getUTCDay()];

// Same label SlotFields renders: "Sat 16 Jan" (en-GB, UTC, short weekday/month).
const dayLabel = (date) =>
  date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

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
    // Saturday is worked, Sunday never is, and today is worked for the
    // today-enabled check even when that day is Sunday.
    availableDays: [...new Set(["Sat", todayDay()])],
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
    appointmentDate: utcDate(addDays(today(), 10)),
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

async function signIn(email) {
  const context = await browser.newContext({ acceptDownloads: true });
  const page = await context.newPage();
  await page.goto(`${FRONTEND_URL}/login`);
  await page.getByLabel("Email").fill(email);
  await page.locator("#password").fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL(/\/dashboard/);
  return { context, page };
}

const dayButton = (page, date) => page.getByRole("button", { name: dayLabel(date), exact: true });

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
    },
    stdio: "ignore",
  });
  await waitFor(`${BACKEND_URL}/health`, "backend");

  if (!process.env.E2E_SKIP_BUILD) {
    execFileSync("npm", ["run", "build"], {
      cwd: new URL("..", import.meta.url).pathname,
      env: { ...process.env, NEXT_PUBLIC_API_URL: `${BACKEND_URL}/api/v1` },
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

test("the calendar disables past and non-working days and books a working Saturday", async () => {
  const saturday = nextWeekday("Sat");
  const { context, page } = await signIn(mail("patient"));
  try {
    await page.goto(`${APT}/new?doctor=${fixtures.bookingDoctor._id}`);
    await page.getByText("Dr. E2E Booking").first().waitFor();

    // Previous is blocked on the current month; next month is reachable.
    const prev = page.getByRole("button", { name: "Previous month" });
    assert.equal(await prev.isDisabled(), true);
    await page.getByRole("button", { name: "Next month" }).click();
    await page.getByRole("button", { name: "Previous month" }).click();

    // Past day (yesterday) is disabled even though it is a real date.
    const yesterday = addDays(today(), -1);
    if (utcDate(yesterday) >= utcDate(today()).slice(0, 8) + "01") {
      const past = dayButton(page, yesterday);
      if (await past.count()) assert.equal(await past.isDisabled(), true);
    }
    // Sunday is never worked by this doctor.
    const sunday = dayButton(page, nextWeekday("Sun"));
    await page.getByRole("button", { name: "Next month" }).click();
    await page.getByRole("button", { name: "Previous month" }).click();
    if (await sunday.count()) assert.equal(await sunday.isDisabled(), true);

    if (utcDate(saturday).slice(0, 7) !== utcDate(today()).slice(0, 7))
      await page.getByRole("button", { name: "Next month" }).click();
    const sat = dayButton(page, saturday);
    assert.equal(await sat.isEnabled(), true, "working Saturday is selectable");
    assert.equal(await sat.getAttribute("aria-pressed"), "false");
    await sat.click();
    assert.equal(await sat.getAttribute("aria-pressed"), "true");

    await page.getByLabel("Time").selectOption("10:00 AM");
    await page.getByRole("button", { name: "Request appointment" }).click();
    await page.getByText("Slot reserved").first().waitFor();
    assert.match(page.url(), /appointments\/new/);
  } finally {
    await context.close();
  }
});

test("today is selectable when the doctor works today", async () => {
  const { context, page } = await signIn(mail("patient"));
  try {
    await page.goto(`${APT}/new?doctor=${fixtures.todayDoctor._id}`);
    await page.getByText("Dr. E2E Today").first().waitFor();
    const button = dayButton(page, today());
    assert.equal(await page.getByText("Dr. E2E Today").first().isVisible(), true);
    await dayButton(page, today()).waitFor();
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

  const { context, page } = await signIn(mail("patient"));
  try {
    await page.getByRole("link", { name: "Prescriptions" }).first().click();
    await page.waitForURL(/\/dashboard\/prescriptions/);
    // The record that existed before this change is listed without any migration.
    await page.getByText("Prior diagnosis kept as-is").waitFor();
    await page.getByText("E2E seasonal allergy").waitFor();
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
    assert.ok(
      execFileSync("pdftotext", [legacyFile, "-"], { encoding: "utf8" }).includes("LegacyMed E2E")
    );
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

test("the reschedule calendar moves a visit to another offered day", async () => {
  const saturday = addDays(nextWeekday("Sat"), 7);
  const { context, page } = await signIn(mail("patient"));
  try {
    await page.goto(APT);
    await page.getByRole("link", { name: "Reschedule" }).first().click();
    await page.getByRole("heading", { name: "Reschedule appointment" }).waitFor();
    // The current visit stays visible in the header while the new slot starts blank.
    await page.getByText(/currently/).first().waitFor();
    assert.equal(await page.getByLabel("Time").inputValue(), "");

    if (utcDate(saturday).slice(0, 7) !== utcDate(today()).slice(0, 7))
      await page.getByRole("button", { name: "Next month" }).click();
    await dayButton(page, saturday).click();
    await page.getByLabel("Time").selectOption("10:00 AM");
    await page.getByRole("button", { name: "Move appointment" }).click();
    await page.waitForURL(APT);

    const token = await page.evaluate(() => window.localStorage.getItem("medicare.token"));
    const res = await fetch(`${BACKEND_URL}/api/v1/appointments/mine?limit=100`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const { data } = await res.json();
    assert.ok(
      data.some((a) => a.appointmentDate === utcDate(saturday) && a.appointmentTime === "10:00 AM"),
      "rescheduled date persisted"
    );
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

    // Disabled day cells are native disabled buttons: no tab stop, no activation.
    const disabledCells = page.locator("button[disabled]");
    const count = await disabledCells.count();
    assert.ok(count > 0, "gray days exist");
    for (let i = 0; i < count; i += 1) {
      const cell = disabledCells.nth(i);
      const name = await cell.getAttribute("aria-label");
      if (!/\((unavailable)\)$/.test(name ?? "")) continue;
      assert.equal(await cell.evaluate((el) => el.disabled), true);
      await cell.evaluate((el) => el.focus());
      assert.equal(await cell.evaluate((el) => document.activeElement === el), false);
    }
  } finally {
    await context.close();
  }
});