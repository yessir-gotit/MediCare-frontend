import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/site/Logo";

const QUICK_LINKS = [
  { href: "/find-doctors", label: "Find doctors" },
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact" },
  { href: "/register", label: "Create an account" },
];

const PATIENT_LINKS = [
  { href: "/find-doctors", label: "Book an appointment" },
  { href: "/login", label: "My appointments" },
  { href: "/login", label: "Payment history" },
  { href: "/login", label: "Leave a review" },
];

export function Footer() {
  return (
    <footer className="mt-auto bg-card">
      {/* Closing CTA band */}
      <div className="border-t border-border bg-primary text-primary-foreground">
        <div className="shell pt-12">
          <div className="flex flex-wrap items-center justify-between gap-8">
            <h2 className="display-2 text-[2.1rem] leading-[1.1] sm:text-[2.8rem]">
              Start with the right doctor.
            </h2>
            <Link href="/find-doctors" className="btn-pill bg-card text-primary hover:bg-secondary">
              Find a doctor
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-9 border-t border-primary-foreground/25" />

          <div className="flex flex-wrap items-center justify-between gap-6 py-6">
            <Logo tone="inverse" />
            <nav aria-label="Footer" className="flex flex-wrap gap-8 text-[15px]">
              <Link href="/about" className="py-2.5 underline-offset-[6px] hover:underline">
                About
              </Link>
              <Link href="/contact" className="py-2.5 underline-offset-[6px] hover:underline">
                Contact
              </Link>
              <Link href="/login" className="py-2.5 underline-offset-[6px] hover:underline">
                Sign in
              </Link>
            </nav>
          </div>
        </div>
      </div>

      {/* Reference footer */}
      <div className="shell grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <p className="font-display text-lg font-semibold tracking-[-0.02em] text-foreground">
            MediCare Connect
          </p>
          <p className="max-w-56 text-sm leading-relaxed text-muted-foreground">
            Verified doctors, transparent fees, and secure appointments — healthcare booking
            that respects your time.
          </p>
        </div>

        <nav aria-label="Quick links">
          <h2 className="text-sm font-semibold text-foreground">Quick links</h2>
          <ul className="mt-4 space-y-2.5">
            {QUICK_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-primary hover:underline hover:underline-offset-4"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="For patients">
          <h2 className="text-sm font-semibold text-foreground">For patients</h2>
          <ul className="mt-4 space-y-2.5">
            {PATIENT_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-primary hover:underline hover:underline-offset-4"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold text-foreground">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              House 12, Road 5, Dhanmondi, Dhaka 1205, Bangladesh
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <a href="tel:+8809612345678" className="transition-colors hover:text-primary">
                +880 9612-345678
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <a
                href="mailto:support@medicareconnect.example"
                className="min-w-0 break-words text-[13px] transition-colors hover:text-primary"
              >
                support@medicareconnect.example
              </a>
            </li>
            <li className="text-[13px]">Support: Sat–Thu, 9:00–18:00</li>
            <li className="text-[13px]">
              Emergency hotline:{" "}
              <a href="tel:999" className="font-semibold text-primary">
                999
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="shell flex flex-wrap items-center justify-between gap-2 py-5 text-xs text-muted-foreground">
          <p>© 2026 MediCare Connect. All rights reserved.</p>
          <p>Payments secured by Stripe · Appointments verified by admins</p>
        </div>
      </div>
    </footer>
  );
}
