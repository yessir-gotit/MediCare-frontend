"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, ChevronDown, LayoutDashboard, LogOut, Menu, User, X } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { useAuth } from "@/components/providers/AuthProvider";
import { initials } from "@/lib/api";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/find-doctors", label: "Find doctors" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function ProfileMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const close = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full border border-border py-1 pl-1 pr-2.5 text-sm font-medium text-foreground transition-colors hover:bg-soft"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sage text-xs font-semibold text-primary">
          {initials(user.name)}
        </span>
        <span className="max-w-28 truncate">{user.name.split(" ")[0]}</span>
        <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-popover p-1.5 shadow-lg shadow-black/10"
        >
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            <p className="mt-1 inline-flex rounded-full bg-sage px-2 py-0.5 text-[11px] font-semibold capitalize text-primary">
              {user.role}
            </p>
          </div>
          <div className="my-1 border-t border-border" />
          <Link
            href="/dashboard"
            role="menuitem"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-soft"
          >
            <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
            Dashboard
          </Link>
          <Link
            href="/dashboard/profile"
            role="menuitem"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-soft"
          >
            <User className="h-4 w-4 text-muted-foreground" />
            Profile
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={onLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-destructive transition-colors hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();

  const isActive = (link) => pathname === link.href;

  const handleLogout = () => {
    logout();
    setOpen(false);
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur-sm">
      <div className="shell grid h-16 grid-cols-[1fr_auto] items-center lg:h-[76px] lg:grid-cols-[1fr_auto_1fr]">
        <Logo />

        <nav aria-label="Main navigation" className="hidden items-center gap-9 justify-self-center lg:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-[15px] text-foreground underline-offset-[6px] transition-colors hover:underline",
                isActive(link) && "font-semibold"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-5 justify-self-end lg:flex">
          <ThemeToggle />
          <Link
            href="/dashboard"
            className="text-[15px] font-medium text-foreground underline-offset-[6px] transition-colors hover:underline"
          >
            Dashboard
          </Link>

          {loading ? (
            <span className="h-11 w-28 animate-pulse rounded-full bg-soft" aria-hidden="true" />
          ) : user ? (
            <ProfileMenu user={user} onLogout={handleLogout} />
          ) : (
            <>
              <Link
                href="/login"
                className="text-[15px] font-medium text-foreground underline-offset-[6px] transition-colors hover:underline"
              >
                Log in
              </Link>
              <Link href="/register" className="btn-pill">
                Get started
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 justify-self-end lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-soft"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label="Mobile navigation" className="border-t border-border bg-card lg:hidden">
          <div className="shell flex flex-col gap-0.5 py-3">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-3 text-[15px] text-foreground transition-colors hover:bg-soft",
                  isActive(link) && "font-semibold"
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-3 text-[15px] text-foreground transition-colors hover:bg-soft"
            >
              <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
              Dashboard
            </Link>
            <div className="my-2 border-t border-border" />

            {user ? (
              <>
                <Link
                  href="/dashboard/profile"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-3 text-[15px] text-foreground transition-colors hover:bg-soft"
                >
                  <User className="h-4 w-4 text-muted-foreground" />
                  {user.name} · Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-3 text-left text-[15px] text-destructive transition-colors hover:bg-destructive/10"
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </button>
              </>
            ) : (
              <div className="mt-1 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="flex h-11 items-center justify-center rounded-full border border-border text-[15px] font-semibold text-foreground transition-colors hover:bg-soft"
                >
                  Log in
                </Link>
                <Link href="/register" onClick={() => setOpen(false)} className="btn-pill">
                  Get started
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
