import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getUsers, getOfficeName } from "@/lib/store";

const LEVEL_LABEL = { 1: "Administrator", 2: "Supervisor", 3: "Collecting Officer" };

export default async function UsersPage() {
  const user = await getCurrentUser();
  if (user.level !== 1) redirect("/dashboard");

  const users = getUsers();

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h1 className="font-display text-2xl text-ink">Users</h1>
        <p className="text-sm text-ink-soft">
          Access level and bond status for each account — the legacy system tracked this
          separately as &ldquo;Authorized Collector&rdquo; maintenance.
        </p>
      </div>

      <section className="rounded-lg border border-rule bg-paper-raised">
        <table className="ledger-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Position</th>
              <th>Office</th>
              <th>Access</th>
              <th>Reports to</th>
              <th>Bond No.</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.username}>
                <td>
                  {u.name} <span className="text-xs text-ink-soft">({u.username})</span>
                </td>
                <td>{u.position}</td>
                <td>{getOfficeName(u.office)}</td>
                <td>{LEVEL_LABEL[u.level] || u.level}</td>
                <td className="text-ink-soft">{u.supervisor || "—"}</td>
                <td className="amount text-ink-soft">{u.bondNo || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <p className="rounded-lg border border-dashed border-rule bg-paper-raised p-4 text-xs text-ink-soft">
        Demo accounts only — all four sign in with the password <code>demo1234</code>. Passwords
        are stored as salted scrypt hashes (see lib/auth.js), never in plain text.
      </p>
    </div>
  );
}
