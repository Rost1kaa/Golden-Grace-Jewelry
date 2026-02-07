"use client";

import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { CreditCard } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

type CardView = {
  id: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
};

type Props = {
  publishableKey: string;
  initialCardOnFile: CardView | null;
};

type SetupIntentResponse = {
  clientSecret?: string;
  error?: string;
};

type SetupFormProps = {
  clientSecret: string;
  onCancel: () => void;
  onSuccess: () => Promise<void>;
};

function SetupCardForm({ clientSecret, onCancel, onSuccess }: SetupFormProps) {
  const t = useTranslations("accountPayment");
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!stripe || !elements) {
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    const result = await stripe.confirmSetup({
      elements,
      confirmParams: {},
      redirect: "if_required",
    });

    if (result.error) {
      setErrorMessage(result.error.message ?? t("errors.setupFailed"));
      setSubmitting(false);
      return;
    }

    const paymentMethodId =
      typeof result.setupIntent?.payment_method === "string"
        ? result.setupIntent.payment_method
        : result.setupIntent?.payment_method?.id;

    if (!paymentMethodId) {
      setErrorMessage(t("errors.setupFailed"));
      setSubmitting(false);
      return;
    }

    try {
      const defaultResponse = await fetch("/api/account/stripe/payment-method/default", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentMethodId }),
      });

      if (!defaultResponse.ok) {
        setErrorMessage(t("errors.setupFailed"));
        setSubmitting(false);
        return;
      }

      await onSuccess();
    } catch (error) {
      console.error(error);
      setErrorMessage(t("errors.setupFailed"));
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-foreground/10 bg-background/60 p-4">
      <input type="hidden" value={clientSecret} />
      <PaymentElement />
      {errorMessage ? <p className="text-sm text-danger">{errorMessage}</p> : null}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={submitting || !stripe || !elements}
          className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          {submitting ? t("savingCard") : t("saveCard")}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-foreground/20 px-4 py-2 text-sm"
        >
          {t("cancel")}
        </button>
      </div>
    </form>
  );
}

export function PaymentMethodsClient({ publishableKey, initialCardOnFile }: Props) {
  const t = useTranslations("accountPayment");
  const [cardOnFile, setCardOnFile] = useState<CardView | null>(initialCardOnFile);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [detaching, setDetaching] = useState(false);

  const stripePromise = useMemo(
    () => (publishableKey ? loadStripe(publishableKey) : Promise.resolve(null)),
    [publishableKey],
  );

  async function refreshCard() {
    const response = await fetch("/api/account/stripe/payment-methods");
    if (!response.ok) {
      throw new Error("Failed to refresh payment method");
    }
    const json = (await response.json()) as { cardOnFile: CardView | null };
    setCardOnFile(json.cardOnFile ?? null);
  }

  async function startSetup() {
    setStatus(null);
    setLoading(true);
    try {
      const response = await fetch("/api/account/stripe/setup-intent", { method: "POST" });
      const json = (await response.json()) as SetupIntentResponse;
      if (!response.ok || !json.clientSecret) {
        setStatus({ type: "error", message: t("errors.setupFailed") });
        return;
      }
      setClientSecret(json.clientSecret);
    } catch (error) {
      console.error(error);
      setStatus({ type: "error", message: t("errors.setupFailed") });
    } finally {
      setLoading(false);
    }
  }

  async function detachCard() {
    if (!cardOnFile) {
      return;
    }

    setStatus(null);
    setDetaching(true);
    try {
      const response = await fetch("/api/account/stripe/payment-method/detach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentMethodId: cardOnFile.id }),
      });

      if (!response.ok) {
        setStatus({ type: "error", message: t("errors.detachFailed") });
        return;
      }

      await refreshCard();
      setStatus({ type: "success", message: t("cardRemoved") });
    } catch (error) {
      console.error(error);
      setStatus({ type: "error", message: t("errors.detachFailed") });
    } finally {
      setDetaching(false);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-foreground/10 bg-card p-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold">{t("title")}</h2>
        <p className="text-sm text-foreground/70">{t("subtitle")}</p>
      </div>

      <div className="rounded-xl border border-foreground/10 bg-background/60 p-4">
        <p className="text-sm font-medium">{t("cardOnFile")}</p>
        {cardOnFile ? (
          <div className="mt-2 flex items-center gap-3 text-sm">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-primary">
              <CreditCard className="h-4 w-4" />
            </span>
            <div>
              <p className="font-medium">{cardOnFile.brand.toUpperCase()} •••• {cardOnFile.last4}</p>
              <p className="text-foreground/65">
                {t("expires", { month: cardOnFile.expMonth, year: cardOnFile.expYear })}
              </p>
            </div>
          </div>
        ) : (
          <p className="mt-2 text-sm text-foreground/65">{t("noCard")}</p>
        )}
      </div>

      {status ? (
        <p
          className={`rounded-lg px-3 py-2 text-sm ${
            status.type === "success" ? "bg-success/15 text-success" : "bg-danger/15 text-danger"
          }`}
          role="status"
        >
          {status.message}
        </p>
      ) : null}

      {publishableKey ? (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={startSetup}
            disabled={loading}
            className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
          >
            {loading ? t("loading") : cardOnFile ? t("updateCard") : t("addCard")}
          </button>
          {cardOnFile ? (
            <button
              type="button"
              onClick={detachCard}
              disabled={detaching}
              className="rounded-full border border-danger/35 px-4 py-2 text-sm text-danger disabled:opacity-60"
            >
              {detaching ? t("removing") : t("removeCard")}
            </button>
          ) : null}
        </div>
      ) : (
        <p className="text-sm text-danger">{t("errors.missingPublishableKey")}</p>
      )}

      {clientSecret && publishableKey ? (
        <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: "stripe" } }}>
          <SetupCardForm
            clientSecret={clientSecret}
            onCancel={() => setClientSecret(null)}
            onSuccess={async () => {
              await refreshCard();
              setClientSecret(null);
              setStatus({ type: "success", message: t("cardSaved") });
            }}
          />
        </Elements>
      ) : null}
    </div>
  );
}
