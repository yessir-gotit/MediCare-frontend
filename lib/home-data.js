export const SPECIALIZATIONS = [
  {
    slug: "Cardiology",
    icon: "HeartPulse",
    title: "Cardiology",
    blurb: "Heart health, blood pressure, and cardiac screening.",
  },
  {
    slug: "Neurology",
    icon: "Brain",
    title: "Neurology",
    blurb: "Headaches, seizures, nerve pain, and sleep issues.",
  },
  {
    slug: "Orthopedics",
    icon: "Bone",
    title: "Orthopedics",
    blurb: "Bones, joints, back pain, and sports injuries.",
  },
  {
    slug: "Pediatrics",
    icon: "Baby",
    title: "Pediatrics",
    blurb: "Newborns to teens: growth, vaccines, and fevers.",
  },
  {
    slug: "Dermatology",
    icon: "ScanFace",
    title: "Dermatology",
    blurb: "Skin, hair, allergies, and cosmetic concerns.",
  },
  {
    slug: "General",
    icon: "Stethoscope",
    title: "General Medicine",
    blurb: "Everyday illness, checkups, and referrals.",
  },
];

export const STAT_ROWS = [
  { key: "totalDoctors", label: "Verified doctors" },
  { key: "totalPatients", label: "Registered patients" },
  { key: "totalAppointments", label: "Appointments" },
  { key: "totalReviews", label: "Patient reviews" },
];

export const BOOKING_STEPS = [
  {
    index: "01",
    icon: "Search",
    title: "Search verified doctors",
    text: "Filter by specialization, fee, experience, and real patient ratings. Every profile is admin-verified.",
  },
  {
    index: "02",
    icon: "CalendarCheck",
    title: "Book and pay securely",
    text: "Pick a day and time that suits you, then confirm with Stripe. Free rescheduling up to 24 hours before.",
  },
  {
    index: "03",
    icon: "FileText",
    title: "Visit and follow up",
    text: "Meet your doctor, receive a digital prescription, and leave a review that helps the next patient.",
  },
];

export const WHY_POINTS = [
  {
    icon: "ShieldCheck",
    title: "Every doctor is verified",
    text: "Admins review credentials before a profile ever goes public. No unverified listings, no guesswork.",
  },
  {
    icon: "CreditCard",
    title: "Payments you can trust",
    text: "Stripe-secured checkout with server-side fee checks. The amount always matches the doctor's real fee.",
  },
  {
    icon: "FileText",
    title: "Prescriptions in one place",
    text: "Diagnosis, dosage, and notes stay attached to your visit, ready for refills and follow-ups.",
  },
  {
    icon: "LayoutDashboard",
    title: "Dashboards for every role",
    text: "Patients, doctors, and admins each get a workspace: bookings, schedules, reviews, and analytics.",
  },
];

export const FALLBACK_STORIES = [
  {
    quote:
      "I booked a cardiology visit at 9 in the morning and was seen the same evening. The digital prescription made the pharmacy trip effortless.",
    patient: "Rahima K.",
    context: "Cardiology patient \u00B7 Dhaka",
  },
  {
    quote:
      "My father's neurology follow-ups used to mean a full day at the hospital. Now we pick a slot, pay online, and walk straight in.",
    patient: "Tanvir H.",
    context: "Caregiver \u00B7 Chattogram",
  },
  {
    quote:
      "The reviews were honest and the fee was exactly what I paid. No surprises at the counter, which never happens with clinic visits.",
    patient: "Nusrat S.",
    context: "Dermatology patient \u00B7 Dhaka",
  },
];
