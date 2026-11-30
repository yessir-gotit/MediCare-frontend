# MediCare Connect — Frontend (A10_CAT-016)

Hospital appointment and healthcare management platform for **patients**, **doctors**, and **admins**: search verified specialists, book a slot, pay the consultation fee with Stripe, and manage every visit from a role-specific dashboard.

Built with the Next.js App Router, Tailwind CSS v4, and a hand-rolled design system. The API lives in a separate repo ([`backend/`](../backend)).

## Live Links and Credentials

| | |
|---|---|
| Live site | _to be filled after deploy_ |
| Client repo | https://github.com/yessir-gotit/MediCare-frontend |
| Server repo | https://github.com/yessir-gotit/MediCare-backend |

Demo accounts (seeded by `npm run seed:demo` / `seed:admin` in the backend, all passwords `Demo@123`):

| Role | Email |
|---|---|
| Admin | `admin@medicare.demo` |
| Doctor | `ayesha.rahman@medicare.demo` |
| Patient | `patient@medicare.demo` |

## Features

**Public**
- Home page with a live featured-doctors grid, platform statistics, patient stories pulled from real reviews, specialization shortcuts, and Framer Motion reveals on two sections
- Find Doctors: debounced search (name or specialization), specialization filter, sorting by fee / experience / rating, URL-backed pagination, and an empty state
- Doctor detail with schedule, ratings, reviews, and a booking CTA
- About, Contact, custom 404 with illustration, global loading and error boundaries

**Auth**
- Email + password register with a strong-password rule (6+ chars, one number, one special character) and an inline strength hint
- Doctor signup requires a medical license number and accepts a photo/PDF of the document, uploaded browser-to-Cloudinary with an unsigned preset
- Google sign-in via Google Identity Services, exchanged for a backend JWT
- Session persists across reloads: the stored token is revalidated against `GET /auth/me` before the guard resolves
- Role-aware redirect after login (`?next=` is honoured for same-site paths only)

**Patient dashboard**
- Overview, appointments (book, reschedule, cancel), inline Stripe checkout, payment history, reviews CRUD, profile

**Doctor dashboard**
- Overview with verification state, appointment requests (accept / reject / complete), schedule and slot management, prescriptions (one per visit, create and edit), profile
- Verification credentials: upload or relink the license document, read the admin's rejection reason, and resubmit — correcting the license returns the profile to the review queue automatically

**Admin dashboard**
- Overview with live totals and a pending-verification banner, user management (suspend / activate / delete), doctor verification queue, all appointments with filters, payment records with revenue totals, and Recharts analytics (rating per doctor + appointment status split)
- The verification queue shows each doctor's license number and document, warns when no license is on file, and records who approved or rejected the profile, when, and why

**Cross-cutting**
- Dark / light theme toggle with a persisted preference and a no-flash boot script
- Tables on `md+` that become cards below it, so status and actions stay reachable on a phone
- Toasts (sonner), dynamic page titles, protected routes, responsive sidebar plus a mobile tab strip

## Tech Stack

Next.js 16 (App Router, Cache Components + Partial Prerendering), React 19, Tailwind CSS v4, Framer Motion, Recharts, `@stripe/react-stripe-js`, axios, sonner, lucide-react, `class-variance-authority` + `tailwind-merge`.

No UI kit was copied: the visual system (warm paper neutrals, one teal accent, pill/card/panel radii, display serif + sans pairing) is defined once in `app/globals.css` as CSS custom properties with light and dark values.

## Getting Started

```bash
cd frontend
npm install
cp .env.example .env.local   # fill in the values below
npm run dev                  # http://localhost:3000
```

The backend must be running and seeded first — see [`backend/README.md`](../backend/README.md). Without it, pages render their offline/empty states instead of crashing.

```bash
npm run build && npm start   # production
npm run lint                 # eslint
npm test                     # node --test on the shared appointment rules
```

## Environment Variables

| Var | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend base URL including `/api/v1`, no trailing slash (required) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe test publishable key; without it the pay panel shows a setup notice |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth web client ID, same value as the backend's `GOOGLE_CLIENT_ID` |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name (optional — enables license-document uploads) |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Cloudinary **unsigned** upload preset (optional, used with the cloud name) |

All five are build-time inlined (`NEXT_PUBLIC_*`), so set them in the host's environment before building — on Vercel, under Project → Settings → Environment Variables.

### Doctor credential uploads (Cloudinary)

Doctor signup asks for a medical license number and, optionally, a photo or PDF of the document. The browser posts the file straight to Cloudinary with an unsigned preset and the API stores only the returned URL, so no file bytes pass through the backend.

To enable it: create a free Cloudinary account, then Settings → Upload → *Add upload preset* → set **Signing mode: Unsigned** and restrict it to images and PDFs. Put the cloud name and the preset name in the two variables above.

Without those variables the form still works — the upload button disables itself and the doctor pastes a document link instead. Cloudinary uploads go through the browser, so there is no server-side file handling to configure or secure.

## Routes

**Public:** `/`, `/find-doctors`, `/doctors/[id]`, `/about`, `/contact`, `/login`, `/register`

**Private** (all under `/dashboard`, guarded by `components/guards/ProtectedRoute.jsx`):

| Route | Roles |
|---|---|
| `/dashboard` | all three (role-specific overview) |
| `/dashboard/appointments`, `/appointments/new`, `/appointments/reschedule`, `/payments`, `/reviews` | patient |
| `/dashboard/prescriptions` | doctor (publish) and patient (download) |
| `/dashboard/requests`, `/dashboard/schedule` | doctor only |
| `/dashboard/users`, `/doctors`, `/all-appointments`, `/payment-management`, `/analytics` | admin |
| `/dashboard/profile` | all three |

Signed-out visitors are redirected to `/login?next=<path>`; a signed-in user on the wrong role's route is sent back to `/dashboard`.

## Auth and JWT on the Client (Challenge 3)

1. `components/providers/AuthProvider.jsx` owns the session. On mount it reads the JWT from `localStorage` and calls `GET /auth/me` to revalidate it, so a hard refresh on a private route stays signed in. A failed revalidation clears the token.
2. Every request goes through `lib/api.js`, which attaches `Authorization: Bearer <token>`. A `401` on an authenticated call dispatches `medicare:unauthorized`, and the provider logs the session out — no stale UI.
3. `ProtectedRoute` renders a skeleton while the session resolves, then either the page, a redirect to login, or a redirect to `/dashboard` for the wrong role. The actual authorization still happens on the server; the guard is UX, not security.
4. The token is never read by a server component and is never put in a URL.

There is no Firebase in this build. Google login uses Google Identity Services' OAuth 2.0 token model so the button can be styled to match the site: the browser gets an access token from Google's own popup, posts it to `POST /auth/google`, and the backend verifies it against Google's `tokeninfo` endpoint before minting a JWT.

## Challenge Mapping

| Challenge | Where |
|---|---|
| 1 — Advanced doctor search | `components/doctors/DoctorFilters.jsx` (350 ms debounce, URL-synced) → `GET /doctors?search=` |
| 2 — Sorting | Same component, `?sort=rating-desc\|experience-desc\|fee-asc\|fee-desc` → `sortBy` + `order` |
| 3 — JWT verification | `lib/api.js`, `components/providers/AuthProvider.jsx`, `components/guards/ProtectedRoute.jsx` |
| 4 — Pagination | `app/find-doctors/page.js` (9 per page, server-rendered prev/next links) |
| Optional 1 — Theme toggle | `components/site/ThemeToggle.jsx` + `lib/theme.js` + the boot script in `app/layout.js` |
| Optional 4 — Table ↔ card | `components/appointments/AppointmentTable.jsx`, and the admin user/appointment tables |

## Project Structure

```
app/            routes, layouts, loading/error/not-found boundaries, globals.css
components/
  site/         navbar, footer, logo, theme toggle, toast host
  home/         hero, featured doctors, specializations, stories, reveals
  doctors/      card, filters, booking CTA
  dashboard/    role nav, page header, pagination, status badges, empty states
  appointments/ slot picker, appointment table + cards
  payments/     Stripe checkout panel
  auth/         auth shell, Google button
  forms/        shared field, password field
  guards/       ProtectedRoute
  providers/    AuthProvider
lib/            api client, auth token helpers, appointment rules (+ tests),
                home loaders, theme store, cn/withParams utils
hooks/
public/
```

## Prescriptions: publish and download

1. **Doctor** — `/dashboard/prescriptions` (nav: Prescriptions). Pick an accepted or completed visit, add the diagnosis, one or more medication rows (name, dosage, frequency, duration) and optional notes, then press **Publish prescription**. A successful `POST /prescriptions` *is* the publish event; there is no separate draft state. The visit leaves the picker because it now has its prescription. Press **Edit** to change it — the next download renders the latest saved data.
2. **Patient** — the same route, reachable from the patient nav entry **Prescriptions**. Each row shows the prescriber, specialization and issue date, with **Download PDF**. The button fetches `GET /prescriptions/:id/pdf` with the bearer token as a blob and saves `prescription-<id>.pdf` through a temporary object URL that is revoked straight after the click. One download runs at a time; a failure shows a toast and the button stays usable for a retry.
3. **Admin and signed-out visitors** see no download UI. The doctor form is never mounted for a patient, and vice versa. Access control itself is enforced by the API, not the UI.

Records created before this feature has no special state: they are simply already published, and they download with no migration.

## Booking calendar and workdays

Booking and rescheduling share `components/appointments/SlotFields.jsx`: an inline month grid where only the doctor's `availableDays` decide what is clickable. Past dates and days the doctor does not work are native `disabled` buttons (gray, skipped by tab order, no hover/selection), and the time select stays disabled until a working date is picked. Weekends are not special — a doctor who works Saturday is bookable on Saturday, and a doctor who does not work Sunday cannot be booked on Sunday. The API enforces the same rules (`appointmentDate` must be a real calendar date, not in the past, on a worked weekday, and at an offered time), so a stale page cannot sneak in an invalid date. The calendar does not claim live availability: a slot taken in the meantime still returns the existing `409 This slot is already booked`.

Rescheduling keeps the current visit in the page header but starts the new date and time blank, so an obsolete slot can never be re-submitted by accident.

## Verification

- `npm run lint` clean, `npm run build` passes with all 25 routes prerendered (static or partial-prerender)
- `npm test` covers the shared date/slot/review-gate rules in `lib/appointments.js`
- `node --test frontend/e2e/prescriptions-and-booking.spec.mjs` drives the real browser flow. Run it **from the workspace root containing `frontend/` and `backend/`** (the directory above this README); every command below is copyable from there:

  ```bash
  npm --prefix frontend ci
  npm --prefix backend ci
  (cd backend && npx playwright install --only-shell chromium)   # Chromium; Poppler must be on PATH
  node --test frontend/e2e/prescriptions-and-booking.spec.mjs
  ```

  It needs:
  - Poppler (`pdfinfo`, `pdftotext`) on `PATH`;
  - ports 5000 and 3000 free — the spec refuses to start otherwise;
  - either a loopback `TEST_MONGODB_URI` whose database name starts with `medicare_test_`, or nothing at all, in which case it boots a throwaway `mongodb-memory-server` instance. A non-loopback URI or a normal database name is rejected before anything is written;
  - it builds the frontend itself (skip with `E2E_SKIP_BUILD=1` when `.next` is already built against `http://localhost:5000/api/v1`) and starts `next start`, the backend, Chromium and its own fixtures, then tears everything down.

  It covers: Saturday enabled / Sunday and past disabled / today enabled when worked, the date group describing its own error with the month as a heading and full-year day labels, previous-month control disabled on the current month, booking without Stripe payment, a known visit rescheduled to another offered day and time and verified by id, a stale slot returning `409`, the doctor publishing two medication rows, the patient downloading a real PDF (filename, `%PDF-` magic, Poppler text), a mocked `503` with retry, a pre-existing prescription still downloadable, no download UI for admin or signed-out users, and no horizontal overflow at 390px with disabled days outside the tab order.
- An earlier Playwright run against `next start` covers: home data sections, search/sort/pagination/empty state, doctor detail title, the 404 page, patient login, booking a slot, paying it with a Stripe test card in the browser, session survival after a hard reload, the route guard when signed out, the doctor and admin dashboards, role isolation, Recharts geometry, zero console errors, and no horizontal overflow at 1440 / 768 / 390 px

## Deployment

Vercel. Set the three `NEXT_PUBLIC_*` variables, point `NEXT_PUBLIC_API_URL` at the deployed backend, and add that same origin to the backend's `CLIENT_URL` so CORS allows credentialed requests. After deploying, re-check: login, a hard refresh on `/dashboard/*`, a full Stripe test payment, and the admin verification flow.
