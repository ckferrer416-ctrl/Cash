import Link from "next/link";
import { getSummary, getCollections, getNextOrNumber } from "@/lib/store";
import { peso, formatDate } from "@/lib/format";
import StatCard from "@/components/StatCard";
import BarChart from "@/components/BarChart";

export default async function DashboardPage() {
  const summary = getSummary();
  const recent = getCollections({ includeVoided: false }).slice(0, 8);
  const nextOr = getNextOrNumber();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-baseline justify-between">
        <h1 className="font-display text-2xl text-ink">Dashboard</h1>
        <p className="amount text-sm text-ink-soft">
          Next OR No. <span className="font-semibold text-brass">{nextOr.toLocaleString()}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total collected" value={peso(summary.totalAmount)} sublabel="Sample data on this deployment" />
        <StatCard label="Official receipts" value={summary.totalCount.toLocaleString()} sublabel="Issued, not voided" />
        <StatCard label="Offices" value={summary.byOffice.length} sublabel="With recorded collections" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-rule bg-paper-raised p-5">
          <h2 className="mb-4 font-display text-lg text-ink">Collections by office</h2>
          <BarChart
            data={summary.byOffice.map((o) => ({ label: o.name.split(" ")[0], value: o.amount }))}
            valueFormatter={peso}
          />
        </section>

        <section className="rounded-lg border border-rule bg-paper-raised p-5">
          <h2 className="mb-4 font-display text-lg text-ink">Top particulars</h2>
          <BarChart
            data={summary.byParticular.slice(0, 6).map((p) => ({ label: p.name, value: p.amount }))}
            valueFormatter={peso}
          />
        </section>
      </div>

      <section className="rounded-lg border border-rule bg-paper-raised">
        <div className="flex items-center justify-between border-b border-rule px-5 py-3">
          <h2 className="font-display text-lg text-ink">Recent collections</h2>
          <Link href="/collections" className="text-sm text-seal hover:underline">
            View all
          </Link>
        </div>
        <table className="ledger-table">
          <thead>
            <tr>
              <th>OR No.</th>
              <th>Date</th>
              <th>Payor</th>
              <th>Office</th>
              <th className="text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((c) => (
              <tr key={c.id}>
                <td className="amount text-brass">{c.orNumber}</td>
                <td>{formatDate(c.orDate)}</td>
                <td className="max-w-xs truncate" title={c.payor}>
                  {c.payor}
                </td>
                <td>{c.office}</td>
                <td className="amount text-right">{peso(c.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
