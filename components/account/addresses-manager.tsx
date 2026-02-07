"use client";

import { MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { addressSchema } from "@/lib/schemas/account";

type AddressItem = {
  id: string;
  country: string;
  city: string;
  postalCode: string | null;
  addressLine1: string;
  addressLine2: string | null;
  isDefault: boolean;
};

type AddressInput = {
  country: string;
  city: string;
  postalCode: string;
  addressLine1: string;
  addressLine2: string;
  isDefault: boolean;
};

type Props = {
  initialAddresses: AddressItem[];
};

const emptyAddress: AddressInput = {
  country: "",
  city: "",
  postalCode: "",
  addressLine1: "",
  addressLine2: "",
  isDefault: false,
};

export function AddressesManager({ initialAddresses }: Props) {
  const t = useTranslations("accountAddresses");
  const [addresses, setAddresses] = useState(initialAddresses);
  const [form, setForm] = useState<AddressInput>(emptyAddress);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [openForm, setOpenForm] = useState(initialAddresses.length === 0);
  const [submitting, setSubmitting] = useState(false);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const hasDefault = useMemo(() => addresses.some((address) => address.isDefault), [addresses]);

  async function refreshAddresses() {
    const response = await fetch("/api/account/addresses", { method: "GET" });
    if (!response.ok) {
      throw new Error("Failed to refresh addresses");
    }
    const json = (await response.json()) as { addresses: AddressItem[] };
    setAddresses(json.addresses);
  }

  function resetForm() {
    setForm(emptyAddress);
    setEditingId(null);
  }

  function openCreate() {
    resetForm();
    setOpenForm(true);
    setStatus(null);
  }

  function openEdit(address: AddressItem) {
    setForm({
      country: address.country,
      city: address.city,
      postalCode: address.postalCode ?? "",
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2 ?? "",
      isDefault: address.isDefault,
    });
    setEditingId(address.id);
    setOpenForm(true);
    setStatus(null);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);

    const parsed = addressSchema.safeParse(form);
    if (!parsed.success) {
      const code = parsed.error.issues[0]?.message ?? "validationError";
      setStatus({
        type: "error",
        message: t.has(`errors.${code}` as never) ? t(`errors.${code}` as never) : t("errors.validationError"),
      });
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = editingId ? `/api/account/addresses/${editingId}` : "/api/account/addresses";
      const method = editingId ? "PATCH" : "POST";
      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const json = (await response.json().catch(() => null)) as { code?: string } | null;
      if (!response.ok) {
        const code = json?.code ?? "saveFailed";
        setStatus({
          type: "error",
          message: t.has(`errors.${code}` as never) ? t(`errors.${code}` as never) : t("errors.saveFailed"),
        });
        return;
      }

      await refreshAddresses();
      setOpenForm(false);
      resetForm();
      setStatus({ type: "success", message: editingId ? t("updated") : t("created") });
    } catch (error) {
      console.error(error);
      setStatus({ type: "error", message: t("errors.saveFailed") });
    } finally {
      setSubmitting(false);
    }
  }

  async function setDefaultAddress(id: string) {
    setLoadingAction(id);
    setStatus(null);
    try {
      const response = await fetch(`/api/account/addresses/${id}/default`, { method: "POST" });
      if (!response.ok) {
        setStatus({ type: "error", message: t("errors.setDefaultFailed") });
        return;
      }
      await refreshAddresses();
      setStatus({ type: "success", message: t("defaultUpdated") });
    } catch (error) {
      console.error(error);
      setStatus({ type: "error", message: t("errors.setDefaultFailed") });
    } finally {
      setLoadingAction(null);
    }
  }

  async function deleteAddress(id: string) {
    setLoadingAction(id);
    setStatus(null);
    try {
      const response = await fetch(`/api/account/addresses/${id}`, { method: "DELETE" });
      if (!response.ok) {
        setStatus({ type: "error", message: t("errors.deleteFailed") });
        return;
      }
      await refreshAddresses();
      setStatus({ type: "success", message: t("deleted") });
    } catch (error) {
      console.error(error);
      setStatus({ type: "error", message: t("errors.deleteFailed") });
    } finally {
      setLoadingAction(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-semibold">{t("title")}</h2>
          <p className="text-sm text-foreground/70">{t("subtitle")}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          <Plus className="h-4 w-4" />
          {t("add")}
        </button>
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

      {openForm ? (
        <form onSubmit={onSubmit} className="space-y-3 rounded-2xl border border-foreground/10 bg-card p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="text-sm">{t("country")}</span>
              <input
                value={form.country}
                onChange={(event) => setForm((prev) => ({ ...prev, country: event.target.value }))}
                className="w-full rounded-lg border border-foreground/15 bg-background px-3 py-2"
                required
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm">{t("city")}</span>
              <input
                value={form.city}
                onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))}
                className="w-full rounded-lg border border-foreground/15 bg-background px-3 py-2"
                required
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm">{t("postalCode")}</span>
              <input
                value={form.postalCode}
                onChange={(event) => setForm((prev) => ({ ...prev, postalCode: event.target.value }))}
                className="w-full rounded-lg border border-foreground/15 bg-background px-3 py-2"
              />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="text-sm">{t("addressLine1")}</span>
              <input
                value={form.addressLine1}
                onChange={(event) => setForm((prev) => ({ ...prev, addressLine1: event.target.value }))}
                className="w-full rounded-lg border border-foreground/15 bg-background px-3 py-2"
                required
              />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="text-sm">{t("addressLine2")}</span>
              <input
                value={form.addressLine2}
                onChange={(event) => setForm((prev) => ({ ...prev, addressLine2: event.target.value }))}
                className="w-full rounded-lg border border-foreground/15 bg-background px-3 py-2"
              />
            </label>
          </div>

          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isDefault || (!hasDefault && !editingId)}
              onChange={(event) => setForm((prev) => ({ ...prev, isDefault: event.target.checked }))}
            />
            {t("setDefault")}
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
            >
              {submitting ? t("saving") : t("save")}
            </button>
            <button
              type="button"
              onClick={() => {
                setOpenForm(false);
                resetForm();
              }}
              className="rounded-full border border-foreground/20 px-4 py-2 text-sm"
            >
              {t("cancel")}
            </button>
          </div>
        </form>
      ) : null}

      {addresses.length === 0 ? (
        <div className="rounded-2xl border border-foreground/10 bg-card p-6 text-sm text-foreground/70">
          {t("empty")}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {addresses.map((address) => (
            <article key={address.id} className="rounded-2xl border border-foreground/10 bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-foreground/60" />
                  <p className="font-medium">{address.city}</p>
                </div>
                {address.isDefault ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-1 text-xs font-medium text-primary">
                    <Star className="h-3 w-3" />
                    {t("defaultBadge")}
                  </span>
                ) : null}
              </div>
              <div className="mt-3 space-y-1 text-sm text-foreground/80">
                <p>{address.addressLine1}</p>
                {address.addressLine2 ? <p>{address.addressLine2}</p> : null}
                <p>
                  {address.city}, {address.country}
                </p>
                {address.postalCode ? <p>{address.postalCode}</p> : null}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(address)}
                  className="inline-flex items-center gap-1 rounded-full border border-foreground/20 px-3 py-1.5 text-xs"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  {t("edit")}
                </button>
                {!address.isDefault ? (
                  <button
                    type="button"
                    onClick={() => setDefaultAddress(address.id)}
                    disabled={loadingAction === address.id}
                    className="rounded-full border border-foreground/20 px-3 py-1.5 text-xs disabled:opacity-60"
                  >
                    {t("setAsDefault")}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => deleteAddress(address.id)}
                  disabled={loadingAction === address.id}
                  className="inline-flex items-center gap-1 rounded-full border border-danger/40 px-3 py-1.5 text-xs text-danger disabled:opacity-60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {t("delete")}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
