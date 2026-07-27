"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function VoidButton({ id }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleVoid() {
    if (!confirm("Are you sure you want to cancel this OR?")) return;
    setBusy(true);
    const res = await fetch(`/api/collections/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "void" }),
    });
    setBusy(false);
    if (res.ok) router.refresh();
  }

  return (
    <button
      onClick={handleVoid}
      disabled={busy}
      className="text-xs text-ink-soft hover:text-stamp disabled:opacity-50"
    >
      Void
    </button>
  );
}
