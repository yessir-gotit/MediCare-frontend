"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FormAlert } from "@/components/forms/Field";
import { useAuth } from "@/components/providers/AuthProvider";
import { needsRole } from "@/lib/auth";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const SRC = "https://accounts.google.com/gsi/client";

// Google Identity Services is a plain script + global object, loaded on first use.
function loadGoogle() {
  if (window.google?.accounts?.oauth2) return Promise.resolve(window.google);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${SRC}"]`);
    const script = existing || document.createElement("script");
    script.addEventListener("load", () => resolve(window.google));
    script.addEventListener("error", () => reject(new Error("Could not load Google sign-in")));
    if (!existing) {
      script.src = SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  });
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="h-4 w-4">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.4 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-2.8-.4-4.1H24v8.4h12.5c-.3 2.1-1.6 5.2-4.6 7.3l7.6 5.9c4.5-4.2 6.6-10.3 6.6-17.5z" />
      <path fill="#FBBC05" d="M10.4 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.8-6.1z" />
      <path fill="#34A853" d="M24 48c6.2 0 11.4-2 15.2-5.6l-7.6-5.9c-2.1 1.5-4.9 2.5-7.6 2.5-6.3 0-11.7-3.9-13.6-9.8l-7.8 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}

// Google sign-in ends in one of two places: a finished account goes on to `next`,
// an unfinished one (brand new, or abandoned before picking a role) goes to the
// /register/complete picker. Pages that already redirect a signed-in user ask
// needsRole() too, so landing here without a role never reaches the dashboard.
export function GoogleButton({ role, licenseNumber, licenseDocumentUrl, next }) {
  const { googleLogin } = useAuth();
  const router = useRouter();
  const clientRef = useRef(null);
  const roleRef = useRef(role);
  const nextRef = useRef(next);
  const credentialsRef = useRef({ licenseNumber, licenseDocumentUrl });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // The token client is created once, so it reads the current role from a ref.
  useEffect(() => {
    roleRef.current = role;
  }, [role]);

  useEffect(() => {
    nextRef.current = next;
  }, [next]);

  useEffect(() => {
    credentialsRef.current = { licenseNumber, licenseDocumentUrl };
  }, [licenseNumber, licenseDocumentUrl]);

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;

    loadGoogle()
      .then((google) => {
        if (cancelled) return;
        clientRef.current = google.accounts.oauth2.initTokenClient({
          client_id: CLIENT_ID,
          scope: "openid email profile",
          callback: async ({ access_token: accessToken }) => {
            setBusy(true);
            setError("");
            try {
              const user = await googleLogin({
                accessToken,
                ...(roleRef.current ? { role: roleRef.current } : {}),
                ...credentialsRef.current,
              });
              toast.success(`Signed in as ${user.name.split(" ")[0]}`);
              if (user.created || needsRole(user)) {
                // First Google sign-in, or an account that never picked: ask.
                router.replace(`/register/complete${nextRef.current ? `?next=${encodeURIComponent(nextRef.current)}` : ""}`);
                return;
              }
              router.replace(nextRef.current || "/dashboard");
            } catch (err) {
              setError(err.message);
              toast.error(err.message);
            } finally {
              setBusy(false);
            }
          },
        });
      })
      .catch((err) => !cancelled && setError(err.message));

    return () => {
      cancelled = true;
    };
  }, [googleLogin, router]);

  const onClick = () => {
    if (!clientRef.current) {
      setError("Google sign-in is still loading. Try again in a moment.");
      return;
    }
    clientRef.current.requestAccessToken();
  };

  if (!CLIENT_ID) {
    return (
      <p className="text-xs text-muted-foreground">
        Google sign-in needs <code className="font-mono">NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> in{" "}
        <code className="font-mono">frontend/.env.local</code>.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {error && <FormAlert>{error}</FormAlert>}
      <button
        type="button"
        onClick={onClick}
        disabled={busy}
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-input bg-card px-5 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-70"
      >
        <GoogleMark />
        {busy ? "Connecting…" : "Continue with Google"}
      </button>
    </div>
  );
}