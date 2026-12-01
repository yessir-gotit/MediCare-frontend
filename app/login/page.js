"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FormAlert, SubmitButton, TextField } from "@/components/forms/Field";
import { PasswordField } from "@/components/forms/PasswordField";
import { AuthShell } from "@/components/auth/AuthShell";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { useAuth } from "@/components/providers/AuthProvider";
import { needsRole, safeNext } from "@/lib/auth";

// Read after mount so the form itself stays prerendered.
const nextTarget = () =>
  typeof window === "undefined"
    ? "/dashboard"
    : safeNext(new URLSearchParams(window.location.search).get("next"));

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, login } = useAuth();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  // Already signed in (or just signed in) → go where they were heading. A Google
  // account with no chosen role is unfinished, so it goes to the picker instead.
  useEffect(() => {
    if (!loading && user)
      router.replace(
        needsRole(user)
          ? `/register/complete?next=${encodeURIComponent(nextTarget())}`
          : nextTarget()
      );
  }, [loading, user, router]);

  const update = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.email.trim()) nextErrors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) nextErrors.email = "Enter a valid email";
    if (!form.password) nextErrors.password = "Password is required";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setPending(true);
    setError("");
    try {
      const signedIn = await login({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      toast.success(`Welcome back, ${signedIn.name.split(" ")[0]}`);
      router.replace(nextTarget());
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      headline={
        <>
          Pick up your care{" "}
          <em className="italic">where you left it.</em>
        </>
      }
    >
      <div className="mx-auto w-full max-w-sm">
        <h1 className="font-display text-[1.7rem] font-semibold tracking-tight text-foreground">
          Log in
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Appointments, prescriptions, and payment history are waiting under the email you
          booked with.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
          <FormAlert>{error}</FormAlert>

          <TextField
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={update("email")}
            error={errors.email}
          />
          <PasswordField
            id="password"
            label="Password"
            autoComplete="current-password"
            placeholder="Your password"
            value={form.password}
            onChange={update("password")}
            error={errors.password}
          />

          <SubmitButton pending={pending}>Log in</SubmitButton>
        </form>

        <div className="mt-6 space-y-3">
          <p className="flex items-center gap-3 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </p>
          <GoogleButton next={nextTarget()} />
        </div>

        <div className="mt-6 border-t border-border pt-4">
          <p className="text-sm text-muted-foreground">
            New to MediCare Connect?{" "}
            <Link href="/register" className="font-semibold text-primary hover:text-primary-strong">
              Create an account
            </Link>
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Trouble signing in?{" "}
            <Link href="/contact" className="font-medium underline underline-offset-4 hover:text-foreground">
              Contact support
            </Link>
          </p>
        </div>
      </div>
    </AuthShell>
  );
}