"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Stethoscope, UserRound } from "lucide-react";
import { FormAlert, SubmitButton, TextField } from "@/components/forms/Field";
import { PasswordField } from "@/components/forms/PasswordField";
import { DocumentUpload } from "@/components/forms/DocumentUpload";
import { AuthShell } from "@/components/auth/AuthShell";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { useAuth } from "@/components/providers/AuthProvider";
import { passwordProblem, safeNext } from "@/lib/auth";
import { cn } from "@/lib/utils";

// Read after mount so the form itself stays prerendered.
const nextTarget = () => safeNext(new URLSearchParams(window.location.search).get("next"));

const ROLES = [
  {
    value: "patient",
    label: "Patient",
    detail: "Book visits and keep your records.",
    icon: UserRound,
  },
  {
    value: "doctor",
    label: "Doctor",
    detail: "Publish a profile after verification.",
    icon: Stethoscope,
  },
];

function RoleChoice({ value, onChange }) {
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-sm font-medium text-foreground">I am registering as</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {ROLES.map(({ value: role, label, detail, icon: Icon }) => {
          const active = value === role;
          return (
            <label
              key={role}
              className={cn(
                "cursor-pointer rounded-lg border px-3 py-2.5 transition-colors focus-within:ring-2 focus-within:ring-ring/40",
                active
                  ? "border-primary bg-accent/60"
                  : "border-input hover:border-primary/40 hover:bg-secondary/60"
              )}
            >
              <input
                type="radio"
                name="role"
                value={role}
                checked={active}
                onChange={onChange}
                className="sr-only"
              />
              <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Icon
                  className={cn("h-4 w-4", active ? "text-primary" : "text-muted-foreground")}
                  strokeWidth={1.9}
                />
                {label}
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                {detail}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function GroupLabel({ children }) {
  return (
    <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
      {children}
    </p>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading, register } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    photo: "",
    password: "",
    role: "patient",
    licenseNumber: "",
    licenseDocumentUrl: "",
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    // A fresh Google account already has a token but no chosen role yet; the
    // picker at /register/complete is where that decision belongs.
    if (!loading && user && user.roleChosen !== false) router.replace(nextTarget());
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
    if (form.role === "doctor") {
      if (form.licenseNumber.trim().length < 3)
        nextErrors.licenseNumber = "Enter your medical license number";
      if (form.licenseDocumentUrl && !/^https?:\/\/\S+$/.test(form.licenseDocumentUrl.trim()))
        nextErrors.licenseDocumentUrl = "Enter a full http(s) URL or upload a file";
    }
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
        ...(form.role === "doctor"
          ? {
              licenseNumber: form.licenseNumber.trim(),
              licenseDocumentUrl: form.licenseDocumentUrl.trim() || undefined,
            }
          : {}),
      });
      toast.success(`Account created — welcome, ${created.name.split(" ")[0]}`);
      if (created.role === "doctor") {
        toast.info("Your credentials are queued for admin review before your profile goes live.");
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
    <AuthShell
      eyebrow="Get started"
      headline={
        <>
          Care that starts <em className="italic">with your name.</em>
        </>
      }
    >
      <div className="mx-auto w-full max-w-md">
        <h1 className="font-display text-[1.7rem] font-semibold tracking-tight text-foreground">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Patients book in minutes. Doctors join a verification queue reviewed by our admin
          team.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-5" noValidate>
          <FormAlert>{error}</FormAlert>

          <div className="space-y-3.5">
            <GroupLabel>Your details</GroupLabel>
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
            <DocumentUpload
              id="photo"
              label="Photo"
              hint="optional"
              imagesOnly
              value={form.photo}
              onChange={(url) => {
                setForm((prev) => ({ ...prev, photo: url }));
                setErrors((prev) => ({ ...prev, photo: undefined }));
              }}
              error={errors.photo}
            />
          </div>

          <div className="space-y-3.5 border-t border-border pt-5">
            <GroupLabel>Account</GroupLabel>
            <PasswordField
              id="password"
              label="Password"
              hint="6+ chars, a number, a special character"
              autoComplete="new-password"
              placeholder="Create a password"
              value={form.password}
              onChange={update("password")}
              error={errors.password}
            />
            <RoleChoice value={form.role} onChange={update("role")} />
            {form.role === "doctor" && (
              <div className="space-y-3.5 rounded-lg border border-border bg-secondary/40 p-3.5">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Patients only see you after an admin checks these credentials against the
                  medical register.
                </p>
                <TextField
                  id="licenseNumber"
                  label="Medical license number"
                  placeholder="BMDC-A-12345"
                  value={form.licenseNumber}
                  onChange={update("licenseNumber")}
                  error={errors.licenseNumber}
                />
                <DocumentUpload
                  id="licenseDocumentUrl"
                  label="License document"
                  hint="photo or PDF"
                  value={form.licenseDocumentUrl}
                  onChange={(url) => {
                    setForm((prev) => ({ ...prev, licenseDocumentUrl: url }));
                    setErrors((prev) => ({ ...prev, licenseDocumentUrl: undefined }));
                  }}
                  error={errors.licenseDocumentUrl}
                />
              </div>
            )}
          </div>

          <SubmitButton pending={pending}>Create account</SubmitButton>
        </form>

        <div className="mt-6 space-y-3">
          <p className="flex items-center gap-3 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </p>
          <GoogleButton
            role={form.role}
            licenseNumber={form.role === "doctor" ? form.licenseNumber.trim() : undefined}
            licenseDocumentUrl={
              form.role === "doctor" ? form.licenseDocumentUrl.trim() || undefined : undefined
            }
          />
        </div>

        <p className="mt-6 border-t border-border pt-4 text-sm text-muted-foreground">
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-primary hover:text-primary-strong">
            Log in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}