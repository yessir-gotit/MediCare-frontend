"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { HeartPulse } from "lucide-react";
import { FormAlert, SubmitButton, TextField } from "@/components/forms/Field";
import { useAuth } from "@/components/providers/AuthProvider";
import { safeNext } from "@/lib/auth";

// Read after mount so the form itself stays prerendered.
const nextTarget = () => safeNext(new URLSearchParams(window.location.search).get("next"));

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, login } = useAuth();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  // Already signed in (or just signed in) → go where they were heading.
  useEffect(() => {
    if (!loading && user) router.replace(nextTarget());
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
    <section className="mx-auto w-full max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <HeartPulse className="h-5 w-5" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight text-foreground">
          Log in
        </h1>
        <p className="mt-1 mb-6 text-sm text-muted-foreground">
          Access your appointments, prescriptions, and payment history.
        </p>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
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
          <TextField
            id="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Your password"
            value={form.password}
            onChange={update("password")}
            error={errors.password}
          />

          <SubmitButton pending={pending}>Log in</SubmitButton>

          <p className="text-center text-sm text-muted-foreground">
            New to MediCare Connect?{" "}
            <Link href="/register" className="font-semibold text-primary hover:text-primary-strong">
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
}