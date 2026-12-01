"use client";

import { useState } from "react";
import { toast } from "sonner";
import { FormAlert, SelectField, SubmitButton, TextField } from "@/components/forms/Field";
import { DocumentUpload } from "@/components/forms/DocumentUpload";
import { useAuth } from "@/components/providers/AuthProvider";
import { apiRequest, initials } from "@/lib/api";

export default function ProfilePage() {
  const { user, token, refresh } = useAuth();

  const [form, setForm] = useState({
    name: user.name ?? "",
    photo: user.photo ?? "",
    phone: user.phone ?? "",
    gender: user.gender ?? "",
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const update = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (form.name.trim().length < 2) nextErrors.name = "Enter your full name";
    if (form.photo && !/^https?:\/\/\S+$/.test(form.photo.trim()))
      nextErrors.photo = "Photo must be a full http(s) URL";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setPending(true);
    setError("");
    try {
      await apiRequest(`/users/${user._id}`, {
        method: "PATCH",
        token,
        body: {
          name: form.name.trim(),
          photo: form.photo.trim(),
          phone: form.phone.trim(),
          gender: form.gender || undefined,
        },
      });
      await refresh();
      toast.success("Profile updated");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          Your profile
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          This is how your name appears on appointments, reviews, and prescriptions.
        </p>
      </header>

      <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-5">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 font-display text-lg font-semibold text-primary">
          {initials(user.name)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold text-foreground">{user.name}</p>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          <p className="mt-1 text-xs capitalize text-muted-foreground">
            {user.role} · signed in with {user.provider}
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-border bg-card p-6" noValidate>
        <FormAlert>{error}</FormAlert>

        <TextField
          id="name"
          label="Full name"
          value={form.name}
          onChange={update("name")}
          error={errors.name}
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
        <TextField
          id="phone"
          label="Phone"
          hint="optional"
          type="tel"
          autoComplete="tel"
          placeholder="+880 1XXX-XXXXXX"
          value={form.phone}
          onChange={update("phone")}
        />
        <SelectField id="gender" label="Gender" hint="optional" value={form.gender} onChange={update("gender")}>
          <option value="">Prefer not to say</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
          <option value="prefer-not-to-say">Prefer not to say</option>
        </SelectField>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <SubmitButton pending={pending} className="w-auto">
            Save changes
          </SubmitButton>
          <p className="text-xs text-muted-foreground">Email and role are managed by an admin.</p>
        </div>
      </form>
    </div>
  );
}