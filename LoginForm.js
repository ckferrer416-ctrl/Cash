"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const DEMO_USERS = [
  { username: "cashier1", label: "Cashier" },
  { username: "collector1", label: "Collecting Officer" },
  { username: "collector2", label: "Special Collecting Officer" },
  { username: "admin", label: "IT Administrator" },
];

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "The user name or password is incorrect. Please try again.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border-2 border-seal text-seal">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2 4 5v6c0 5 3.4 8.7 8 9 4.6-.3 8-4 8-9V5l-8-3Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M8.5 12.2 11 14.7l4.5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h1 className="font-display text-2xl text-ink">Cash Collection System</h1>
        <p className="mt-1 text-sm text-ink-soft">Maritime Industry Authority</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-rule bg-paper-raised p-6 shadow-sm">
        <div>
          <label htmlFor="username" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
            User name
          </label>
          <input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            className="w-full rounded-md border border-rule bg-white px-3 py-2 text-ink outline-none focus:border-seal"
            required
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            className="w-full rounded-md border border-rule bg-white px-3 py-2 text-ink outline-none focus:border-seal"
            required
          />
        </div>

        {error && (
          <p role="alert" className="rounded-md bg-stamp/10 px-3 py-2 text-sm text-stamp">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-seal py-2.5 font-medium text-white transition-colors hover:bg-seal-dark disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Log in"}
        </button>
      </form>

      <div className="mt-5 rounded-md border border-dashed border-rule p-3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">Demo accounts (password: demo1234)</p>
        <div className="flex flex-wrap gap-1.5">
          {DEMO_USERS.map((u) => (
            <button
              key={u.username}
              type="button"
              onClick={() => setUsername(u.username)}
              className="rounded border border-rule bg-white px-2 py-1 text-xs text-ink-soft transition-colors hover:border-seal hover:text-seal"
            >
              {u.username}
              <span className="ml-1 text-[10px] text-ink-soft/70">· {u.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
