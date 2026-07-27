"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import StampSeal from "./StampSeal";

const EMPTY_ITEM = { particularId: "", amount: "" };

export default function CollectionsClient({ offices, particulars, currentUsername }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [showForm, setShowForm] = useState(false);
  const [payor, setPayor] = useState("");
  const [office, setOffice] = useState(offices[0]?.code || "");
  const [orDate, setOrDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [items, setItems] = useState([{ ...EMPTY_ITEM }]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedStamp, setSavedStamp] = useState(null);

  const officeParticulars = useMemo(
    () => particulars.filter((p) => p.office === office),
    [particulars, office]
  );

  const total = items.reduce((s, it) => s + (Number(it.amount) || 0), 0);

  function updateFilter(key, value) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.push(`${pathname}?${params.toString()}`);
  }

  function updateItem(idx, field, value) {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  }

  function addItem() {
    if (items.length >= 4) return;
    setItems((prev) => [...prev, { ...EMPTY_ITEM }]);
  }

  function removeItem(idx) {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!payor.trim()) {
      setError("Payor name is required.");
      return;
    }
    const cleanItems = items.filter((it) => it.particularId && Number(it.amount) > 0);
    if (cleanItems.length === 0) {
      setError("Add at least one particular with an amount.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payor,
          office,
          orDate,
          lineItems: cleanItems,
          collector: currentUsername,
          cashier: currentUsername,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Couldn't save this collection.");
        setSaving(false);
        return;
      }
      setSavedStamp({ orNumber: data.orNumber, date: data.orDate });
      setTimeout(() => {
        setSavedStamp(null);
        setShowForm(false);
        setPayor("");
        setItems([{ ...EMPTY_ITEM }]);
        router.refresh();
      }, 1500);
    } catch {
      setError("Couldn't reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          placeholder="Search payor or OR number"
          defaultValue={searchParams.get("q") || ""}
          onKeyDown={(e) => {
            if (e.key === "Enter") updateFilter("q", e.currentTarget.value);
          }}
          className="w-64 rounded-md border border-rule bg-white px-3 py-1.5 text-sm outline-none focus:border-seal"
        />
        <select
          defaultValue={searchParams.get("office") || ""}
          onChange={(e) => updateFilter("office", e.target.value)}
          className="rounded-md border border-rule bg-white px-3 py-1.5 text-sm outline-none focus:border-seal"
        >
          <option value="">All offices</option>
          {offices.map((o) => (
            <option key={o.code} value={o.code}>
              {o.code} — {o.name}
            </option>
          ))}
        </select>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="ml-auto rounded-md bg-seal px-4 py-1.5 text-sm font-medium text-white hover:bg-seal-dark"
        >
          {showForm ? "Close" : "+ New Collection"}
        </button>
      </div>

      {showForm && (
        <div className="relative overflow-hidden rounded-lg border border-rule bg-paper-raised p-5" style={{ borderLeftWidth: 4, borderLeftColor: "var(--color-brass)" }}>
          {savedStamp && <StampSeal orNumber={savedStamp.orNumber} date={savedStamp.date} />}

          <form onSubmit={handleSubmit} className={`space-y-4 ${savedStamp ? "opacity-30" : ""}`}>
            <div className="flex items-baseline justify-between">
              <h3 className="font-display text-lg text-ink">Official Receipt</h3>
              <span className="text-xs text-ink-soft">Recorded by you as collector &amp; cashier</span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-soft">Payor</label>
                <input
                  value={payor}
                  onChange={(e) => setPayor(e.target.value)}
                  placeholder="Company / vessel, or individual name"
                  className="w-full rounded-md border border-rule bg-white px-3 py-2 text-sm outline-none focus:border-seal"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-soft">OR Date</label>
                <input
                  type="date"
                  value={orDate}
                  onChange={(e) => setOrDate(e.target.value)}
                  className="w-full rounded-md border border-rule bg-white px-3 py-2 text-sm outline-none focus:border-seal"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-soft">Office</label>
              <select
                value={office}
                onChange={(e) => {
                  setOffice(e.target.value);
                  setItems([{ ...EMPTY_ITEM }]);
                }}
                className="w-full max-w-xs rounded-md border border-rule bg-white px-3 py-2 text-sm outline-none focus:border-seal"
              >
                {offices.map((o) => (
                  <option key={o.code} value={o.code}>
                    {o.code} — {o.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wide text-ink-soft">Particulars</label>
              {items.map((it, idx) => (
                <div key={idx} className="flex gap-2">
                  <select
                    value={it.particularId}
                    onChange={(e) => updateItem(idx, "particularId", e.target.value)}
                    className="flex-1 rounded-md border border-rule bg-white px-3 py-2 text-sm outline-none focus:border-seal"
                  >
                    <option value="">Select a particular...</option>
                    {officeParticulars.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Amount"
                    value={it.amount}
                    onChange={(e) => updateItem(idx, "amount", e.target.value)}
                    className="amount w-32 rounded-md border border-rule bg-white px-3 py-2 text-sm outline-none focus:border-seal"
                  />
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="rounded-md px-2 text-ink-soft hover:text-stamp"
                      aria-label="Remove particular"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
              {items.length < 4 && (
                <button type="button" onClick={addItem} className="text-sm text-seal hover:underline">
                  + Add another particular
                </button>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-rule pt-3">
              <span className="text-sm text-ink-soft">Total</span>
              <span className="amount text-xl font-semibold text-ink">
                {new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(total)}
              </span>
            </div>

            {error && <p className="rounded-md bg-stamp/10 px-3 py-2 text-sm text-stamp">{error}</p>}

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-md bg-seal py-2.5 font-medium text-white hover:bg-seal-dark disabled:opacity-60"
            >
              {saving ? "Saving..." : "Issue Official Receipt"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
