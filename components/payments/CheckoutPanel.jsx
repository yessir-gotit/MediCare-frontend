"use client";

import { useEffect, useState } from "react";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { toast } from "sonner";
import { FormAlert } from "@/components/forms/Field";
import { apiRequest, formatFee } from "@/lib/api";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

function PayForm({ appointmentId, token, onPaid }) {
  const stripe = useStripe();
  const elements = useElements();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!stripe || !elements) return;
    setPending(true);
    setError("");

    const { error: submitError } = await elements.submit();
    if (submitError) {
      setError(submitError.message);
      setPending(false);
      return;
    }

    // redirect: "if_required" keeps the patient on the page for cards; methods
    // that need a bank redirect still send them through Stripe.
    const { error: payError, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
    });
    if (payError) {
      setError(payError.message);
      setPending(false);
      return;
    }
    if (paymentIntent?.status !== "succeeded") {
      setError("Payment did not complete. Try another payment method.");
      setPending(false);
      return;
    }

    try {
      await apiRequest("/payments/confirm", {
        method: "POST",
        token,
        body: { appointmentId, paymentIntentId: paymentIntent.id },
      });
      toast.success("Consultation fee paid");
      onPaid();
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="max-w-lg space-y-4" noValidate>
      <FormAlert>{error}</FormAlert>
      <PaymentElement onChange={(event) => setPending(false)} />
      <button
        type="submit"
        disabled={!stripe || pending}
        className="flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-70"
      >
        {pending ? "Processing…" : "Pay consultation fee"}
      </button>
    </form>
  );
}

// Inline payment panel expanded under an unpaid appointment row.
export function CheckoutPanel({ appointment, token, onPaid }) {
  const [clientSecret, setClientSecret] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!publishableKey) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    apiRequest("/payments/create-intent", {
      method: "POST",
      token,
      body: { appointmentId: appointment._id },
    })
      .then((res) => {
        if (!cancelled) setClientSecret(res.clientSecret);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [appointment._id, token]);

  if (!publishableKey) {
    return (
      <p className="max-w-lg rounded-lg border border-border bg-card px-3.5 py-3 text-sm text-muted-foreground">
        Card payments need <code className="font-mono text-xs">NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code>{" "}
        in <code className="font-mono text-xs">frontend/.env.local</code>.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Paying <span className="font-semibold text-foreground">{formatFee(appointment.doctorId?.consultationFee)}</span>{" "}
        to {appointment.doctorId?.doctorName}. The fee is verified server-side before the appointment is
        marked paid.
      </p>
      {error && <FormAlert>{error}</FormAlert>}
      {loading || !clientSecret ? (
        <div className="h-28 max-w-lg animate-pulse rounded-lg bg-secondary" aria-busy="true" />
      ) : (
        <Elements stripe={stripePromise} options={{ clientSecret }}>
          <PayForm appointmentId={appointment._id} token={token} onPaid={onPaid} />
        </Elements>
      )}
    </div>
  );
}