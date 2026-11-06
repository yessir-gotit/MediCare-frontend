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
- Google sign-in via Google Identity Services, exchanged for a backend JWT
- Session persists across reloads: the stored token is revalidated against `GET /auth/me` before the guard resolves
- Role-aware redirect after login (`?next=` is honoured for same-site paths only)

**Patient dashboard**
- Overview, appointments (book, reschedule, cancel), inline Stripe checkout, payment history, reviews CRUD, profile

**Doctor dashboard**
- Overview with verification state, appointment requests (accept / reject / complete), schedule and slot management, prescriptions (one per visit, create and edit), profile

**Admin dashboard**
- Overview with live totals and a pending-verification banner, user management (suspend / activate / delete), doctor verification queue, all appointments with filters, payment records with revenue totals, and Recharts analytics (rating per doctor + appointment status split)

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

All three are build-time inlined (`NEXT_PUBLIC_*`), so set them in the host's environment before building — on Vercel, under Project → Settings → Environment Variables.

## Routes

**Public:** `/`, `/find-doctors`, `/doctors/[id]`, `/about`, `/contact`, `/login`, `/register`

**Private** (all under `/dashboard`, guarded by `components/guards/ProtectedRoute.jsx`):

| Route | Roles |
|---|---|
| `/dashboard` | all three (role-specific overview) |
| `/dashboard/appointments`, `/appointments/new`, `/appointments/reschedule`, `/payments`, `/reviews` | patient |
| `/dashboard/requests`, `/schedule`, `/prescriptions` | doctor |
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

## Verification

- `npm run lint` clean, `npm run build` passes with all 25 routes prerendered (static or partial-prerender)
- `npm test` covers the shared date/slot/review-gate rules in `lib/appointments.js`
- A Playwright run against `next start` covers: home data sections, search/sort/pagination/empty state, doctor detail title, the 404 page, patient login, booking a slot, paying it with a Stripe test card in the browser, session survival after a hard reload, the route guard when signed out, the doctor and admin dashboards, role isolation, Recharts geometry, zero console errors, and no horizontal overflow at 1440 / 768 / 390 px

## Deployment

Vercel. Set the three `NEXT_PUBLIC_*` variables, point `NEXT_PUBLIC_API_URL` at the deployed backend, and add that same origin to the backend's `CLIENT_URL` so CORS allows credentialed requests. After deploying, re-check: login, a hard refresh on `/dashboard/*`, a full Stripe test payment, and the admin verification flow.
