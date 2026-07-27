"use client";

import { useRouter } from "next/navigation";

export default function Topbar({ name, position, office }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="flex items-center justify-between border-b border-rule bg-paper-raised px-6 py-3">
      <div className="text-sm text-ink-soft">
        <span className="text-ink">{name}</span>
        {position ? <span> · {position}</span> : null}
        {office ? <span className="ml-1 rounded bg-rule/60 px-1.5 py-0.5 text-xs text-ink-soft">{office}</span> : null}
      </div>
      <button
        onClick={handleLogout}
        className="rounded-md border border-rule px-3 py-1.5 text-sm text-ink-soft transition-colors hover:border-stamp hover:text-stamp"
      >
        Log out
      </button>
    </header>
  );
}
