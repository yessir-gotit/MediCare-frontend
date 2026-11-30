"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Stethoscope, UserRound } from "lucide-react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/AuthShell";
import { FormAlert, SubmitButton, TextField } from "@/components/forms/Field";
import { DocumentUpload } from "@/components/forms/DocumentUpload";
import { useAuth } from "@/components/providers/AuthProvider";
import { safeNext } from "@/lib/auth";
import { cn } from "@/lib/utils";

// Read after mount so the page itself stays prerendered.
const nextTarget = () => safeNext(new URLSearchParams(window.location.search).get("next"));

const ROLES = [
  {
    value: "patient",
    label: "Patient",
    detail: "Book visits, pay securely, keep your records.",
    icon: UserRound,
  },
  {
    value: "doctor",
    label: "Doctor",
    detail: "Publish a profile once an admin verifies you.",
    icon: Stethoscope,
  },
];

export default function CompleteRegistrationPage() {
  const router = useRouter();
  const { user, loading, setRole } = useAuth();

  const [role, setRoleChoice] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [licenseDocumentUrl, setLicenseDocumentUrl] = useState("");
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  // Reaching this page without a session means the Google step never finished.
  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  const onSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!role) nextErrors.role = "Choose how you will use MediCare Connect";
    if (role === "doctor" && licenseNumber.trim().length < 3)
      nextErrors.licenseNumber = "Enter your medical license number";
    if (licenseDocumentUrl && !/^https?:\/\/\S+$/.test(licenseDocumentUrl.trim()))
      nextErrors.licenseDocumentUrl = "Enter a full http(s) URL or upload a file";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setPending(true);
    setError("");
    try {
      await setRole({
        role,
        ...(role === "doctor"
          ? {
              licenseNumber: licenseNumber.trim(),
              licenseDocumentUrl: licenseDocumentUrl.trim() || undefined,
            }
          : {}),
      });
      toast.success(
        role === "doctor"
          ? "Doctor profile submitted for admin review"
          : `Welcome to MediCare Connect, ${user.name.split(" ")[0]}`
      );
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
      eyebrow="One last step"
      headline={
        <>
          How will you <em className="italic">use MediCare?</em>
        </>
      }
    >
      <div className="mx-auto w-full max-w-md">
        <h1 className="font-display text-[1.7rem] font-semibold tracking-tight text-foreground">
          Finish your account
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {user ? (
            <>
              Signed in as <span className="font-medium text-foreground">{user.email}</span>. Pick
              the account type that fits you.
            </>
          ) : (
            "Pick the account type that fits you."
          )}
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-5" noValidate>
          <FormAlert>{error}</FormAlert>

          <fieldset className="space-y-1.5">
            <legend className="text-sm font-medium text-foreground">I am joining as</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {ROLES.map(({ value, label, detail, icon: Icon }) => {
                const active = role === value;
                return (
                  <label
                    key={value}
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
                      value={value}
                      checked={active}
                      onChange={() => {
                        setRoleChoice(value);
                        setErrors((prev) => ({ ...prev, role: undefined }));
                      }}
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
            {errors.role && <p className="text-xs text-destructive">{errors.role}</p>}
          </fieldset>

          {role === "doctor" && (
            <div className="space-y-3.5 rounded-lg border border-border bg-secondary/40 p-3.5">
              <p className="text-xs leading-relaxed text-muted-foreground">
                Patients only see you after an admin checks these credentials against the medical
                register.
              </p>
              <TextField
                id="licenseNumber"
                label="Medical license number"
                placeholder="BMDC-A-12345"
                value={licenseNumber}
                onChange={(event) => {
                  setLicenseNumber(event.target.value);
                  setErrors((prev) => ({ ...prev, licenseNumber: undefined }));
                }}
                error={errors.licenseNumber}
              />
              <DocumentUpload
                id="licenseDocumentUrl"
                label="License document"
                hint="photo or PDF"
                value={licenseDocumentUrl}
                onChange={(url) => {
                  setLicenseDocumentUrl(url);
                  setErrors((prev) => ({ ...prev, licenseDocumentUrl: undefined }));
                }}
                error={errors.licenseDocumentUrl}
              />
            </div>
          )}

          <SubmitButton pending={pending}>
            {role === "doctor" ? "Submit for verification" : "Start booking"}
          </SubmitButton>
        </form>

        <p className="mt-6 border-t border-border pt-4 text-sm text-muted-foreground">
          Wrong account?{" "}
          <Link href="/login" className="font-semibold text-primary hover:text-primary-strong">
            Back to login
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}