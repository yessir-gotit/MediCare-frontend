"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { UserPlus } from "lucide-react";
import { FormAlert, SelectField, SubmitButton, TextField } from "@/components/forms/Field";
import { useAuth } from "@/components/providers/AuthProvider";
import { passwordProblem, safeNext } from "@/lib/auth";

// Read after mount so the form itself stays prerendered.
const nextTarget = () => safeNext(new URLSearchParams(window.location.search).get("next"));

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading, register } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    photo: "",
    password: "",
    role: "patient",
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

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
    if (form.name.trim().length < 2) nextErrors.name = "Enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) nextErrors.email = "Enter a valid email";
    if (form.photo && !/^https?:\/\/\S+$/.test(form.photo.trim()))
      nextErrors.photo = "Photo must be a full http(s) URL";
    const passwordError = passwordProblem(form.password);
    if (passwordError) nextErrors.password = passwordError;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setPending(true);
    setError("");
    try {
      const created = await register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        photo: form.photo.trim() || undefined,
        role: form.role,
      });
      toast.success(`Account created — welcome, ${created.name.split(" ")[0]}`);
      if (created.role === "doctor") {
        toast.info("Doctor profiles stay hidden until an admin verifies them.");
      }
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
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          Create your account
        </h1>
        <p className="mt-1 mb-6 text-sm text-muted-foreground">
          Patients book in minutes. Doctors join a verification queue reviewed by our admin team.
        </p>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <FormAlert>{error}</FormAlert>

          <TextField
            id="name"
            label="Full name"
            autoComplete="name"
            placeholder="Ayesha Rahman"
            value={form.name}
            onChange={update("name")}
            error={errors.name}
          />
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
            id="photo"
            label="Photo URL"
            hint="optional"
            placeholder="https://…"
            value={form.photo}
            onChange={update("photo")}
            error={errors.photo}
          />
          <TextField
            id="password"
            label="Password"
            hint="6+ chars, a number, a special character"
            type="password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={form.password}
            onChange={update("password")}
            error={errors.password}
          />
          <SelectField
            id="role"
            label="I am registering as"
            value={form.role}
            onChange={update("role")}
          >
            <option value="patient">Patient — book appointments</option>
            <option value="doctor">Doctor — publish a profile</option>
          </SelectField>

          <SubmitButton pending={pending}>
            <UserPlus className="h-4 w-4" />
            Create account
          </SubmitButton>

          <p className="text-center text-sm text-muted-foreground">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-primary hover:text-primary-strong">
              Log in
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
}