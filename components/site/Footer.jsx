import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/site/Logo";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/find-doctors", label: "Find Doctors" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
];

const PATIENT_LINKS = [
  { href: "/find-doctors", label: "Book an appointment" },
  { href: "/find-doctors", label: "Browse specialists" },
  { href: "/login", label: "My appointments" },
  { href: "/login", label: "Payment history" },
  { href: "/login", label: "Leave a review" },
];

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
      <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5H16.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4V11H7.5v3h2.7v7h3.3Z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
      <path d="M17.2 4h2.6l-5.7 6.5L20.9 20h-5.3l-4.1-5.4L6.7 20H4.1l6.1-7L3.5 4h5.4l3.7 4.9L17.2 4Zm-.9 14.4h1.4L7.1 5.5H5.6l10.7 12.9Z" />
    </svg>
  );
}

function YoutubeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
      <path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.9C18.2 4.9 12 4.9 12 4.9s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.9c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.9A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8ZM10 15.1V8.9l5.2 3.1-5.2 3.1Z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
      <path d="M6.4 8.9H3.6V20h2.8V8.9ZM5 3.6a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM20.4 13.9c0-3-1.6-4.4-3.8-4.4-1.7 0-2.5 1-3 1.6V8.9H10.8V20h2.8v-5.6c0-1.5.8-2.4 2-2.4s1.9.9 1.9 2.4V20h2.9v-6.1Z" />
    </svg>
  );
}

const SOCIALS = [
  { label: "Facebook", Icon: FacebookIcon, href: "https://facebook.com" },
  { label: "X", Icon: XIcon, href: "https://x.com" },
  { label: "YouTube", Icon: YoutubeIcon, href: "https://youtube.com" },
  { label: "LinkedIn", Icon: LinkedinIcon, href: "https://linkedin.com" },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="border-b border-border bg-primary text-primary-foreground">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <p className="flex items-center gap-2 text-sm font-medium">
            <Phone className="h-4 w-4" />
            24/7 Emergency Hotline
            <a href="tel:999" className="font-display text-base font-bold tracking-wide">
              999
            </a>
          </p>
          <p className="text-xs text-primary-foreground/75">
            For life-threatening emergencies, call first — then book your follow-up here.
          </p>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-56 text-sm leading-relaxed text-muted-foreground">
            Verified doctors, transparent fees, and secure appointments — healthcare booking
            that respects your time.
          </p>
          <div className="flex gap-2">
            {SOCIALS.map(({ label, Icon, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`MediCare Connect on ${label}`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-foreground">Quick links</h3>
          <ul className="mt-4 space-y-2.5">
            {QUICK_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-foreground">For patients</h3>
          <ul className="mt-4 space-y-2.5">
            {PATIENT_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-foreground">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              House 12, Road 5, Dhanmondi, Dhaka 1205, Bangladesh
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-primary" />
              <a href="tel:+8809612345678" className="transition-colors hover:text-primary">
                +880 9612-345678
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <a
                href="mailto:support@medicareconnect.example"
                className="min-w-0 break-words text-[13px] transition-colors hover:text-primary"
              >
                support@medicareconnect.example
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="h-4 w-4 shrink-0 text-center text-xs font-bold text-primary">
                H
              </span>
              Support: Sat–Thu, 9:00–18:00
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:px-6">
          <p>© 2026 MediCare Connect. All rights reserved.</p>
          <p>Payments secured by Stripe · Appointments verified by admins</p>
        </div>
      </div>
    </footer>
  );
}
