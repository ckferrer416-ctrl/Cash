import { Fragment } from "react";
import { getCollections, getTransmittals, getOrBooklets, getParticularById } from "@/lib/store";
import { peso, formatDate } from "@/lib/format";

function groupByDate(collections) {
  const groups = {};
  for (const c of collections) {
    groups[c.orDate] = groups[c.orDate] || [];
    groups[c.orDate].push(c);
  }
  return Object.entries(groups).sort(([a], [b]) => (a < b ? -1 : 1));
}

export default async function ReportsPage({ searchParams }) {
  const sp = await searchParams;
  const from = sp.from || "";
  const to = sp.to || "";

  const collections = getCollections({ from: from || undefined, to: to || undefined, includeVoided: false });
  const grouped = groupByDate(collections);
  const periodTotal = collections.reduce((s, c) => s + c.total, 0);

  const transmittals = getTransmittals();
  const transmittalTotal = transmittals.reduce((s, t) => s + t.amount, 0);
  const booklets = getOrBooklets();

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl text-ink">Reports</h1>
        <a
          href="/api/export"
          className="rounded-md border border-rule bg-paper-raised px-3 py-1.5 text-sm text-ink-soft hover:border-seal hover:text-seal"
        >
          Export to CSV
        </a>
      </div>

      <section className="rounded-lg border border-rule bg-paper-raised">
        <div className="border-b border-rule px-5 py-4">
          <h2 className="text-center font-display text-xl text-ink">Report of Collections and Deposits</h2>
          <p className="text-center text-xs text-ink-soft">Maritime Industry Authority · Manila</p>
          <form className="mt-3 flex flex-wrap items-end justify-center gap-3">
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-wide text-ink-soft">From</label>
              <input type="date" name="from" defaultValue={from} className="rounded-md border border-rule bg-white px-2 py-1 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-wide text-ink-soft">To</label>
              <input type="date" name="to" defaultValue={to} className="rounded-md border border-rule bg-white px-2 py-1 text-sm" />
            </div>
            <button className="rounded-md bg-seal px-3 py-1.5 text-sm text-white hover:bg-seal-dark">Preview</button>
          </form>
        </div>

        <table className="ledger-table">
          <thead>
            <tr>
              <th>Date / OR No.</th>
              <th>Name of Payor</th>
              <th>Particulars</th>
              <th className="text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {grouped.map(([date, rows]) => {
              const dayTotal = rows.reduce((s, c) => s + c.total, 0);
              return (
                <Fragment key={date}>
                  <tr>
                    <td colSpan={4} className="bg-paper pt-4 font-sans text-xs font-semibold text-ink-soft">
                      {formatDate(date)}
                    </td>
                  </tr>
                  {rows.map((c) => (
                    <tr key={c.id}>
                      <td className="text-brass">{c.orNumber}</td>
                      <td className="max-w-[14rem] truncate" title={c.payor}>
                        {c.payor}
                      </td>
                      <td className="text-ink-soft">
                        {c.lineItems
                          .map((li) => getParticularById(li.particularId)?.name || li.particularId)
                          .join("; ")}
                      </td>
                      <td className="amount text-right">{peso(c.total)}</td>
                    </tr>
                  ))}
                  <tr className="font-semibold">
                    <td colSpan={3}>TOTAL ({formatDate(date)})</td>
                    <td className="amount text-right">{peso(dayTotal)}</td>
                  </tr>
                </Fragment>
              );
            })}
            {grouped.length === 0 && (
              <tr>
                <td colSpan={4} className="py-8 text-center font-sans text-sm text-ink-soft">
                  No collections in this period.
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className="font-semibold">
              <td colSpan={3}>PERIOD TOTAL</td>
              <td className="amount text-right">{peso(periodTotal)}</td>
            </tr>
          </tfoot>
        </table>
      </section>

      <section className="rounded-lg border border-rule bg-paper-raised">
        <div className="border-b border-rule px-5 py-3">
          <h2 className="font-display text-lg text-ink">Bank Remittance Advice</h2>
          <p className="text-xs text-ink-soft">
            Deposit-slip detail (province/branch/agency, fund, and account code) for
            remitting collected cash to the depository bank
          </p>
        </div>
        <table className="ledger-table">
          <thead>
            <tr>
              <th>Report No.</th>
              <th>Deposit date</th>
              <th>Agency code</th>
              <th>Account code</th>
              <th>Fund</th>
              <th className="text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {transmittals.map((t, i) => (
              <tr key={i}>
                <td className="text-brass">{t.repNo}</td>
                <td className="whitespace-nowrap">{formatDate(t.depDate)}</td>
                <td>{t.agyCode}</td>
                <td>{t.collCode}</td>
                <td>{t.fundCode}</td>
                <td className="amount text-right">{peso(t.amount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-semibold">
              <td colSpan={5}>Total remitted</td>
              <td className="amount text-right">{peso(transmittalTotal)}</td>
            </tr>
          </tfoot>
        </table>
      </section>

      <section className="rounded-lg border border-rule bg-paper-raised">
        <div className="border-b border-rule px-5 py-3">
          <h2 className="font-display text-lg text-ink">Official Receipt Series</h2>
          <p className="text-xs text-ink-soft">Pre-printed OR booklet number ranges carried over from the legacy system</p>
        </div>
        <table className="ledger-table">
          <thead>
            <tr>
              <th>Series</th>
              <th>Starting numbers</th>
            </tr>
          </thead>
          <tbody>
            {booklets.map((b) => (
              <tr key={b.series}>
                <td className="text-brass">{b.series}</td>
                <td className="amount text-ink-soft">{b.startNumbers.join("  ·  ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
