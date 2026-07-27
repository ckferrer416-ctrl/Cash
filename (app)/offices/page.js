import { getOffices, getSummary, getParticulars } from "@/lib/store";
import { peso } from "@/lib/format";

export default async function OfficesPage() {
  const offices = getOffices();
  const summary = getSummary();
  const particulars = getParticulars();
  const totalsByCode = Object.fromEntries(summary.byOffice.map((o) => [o.office, o]));
  const particularCountByCode = {};
  for (const p of particulars) {
    particularCountByCode[p.office] = (particularCountByCode[p.office] || 0) + 1;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <h1 className="font-display text-2xl text-ink">Offices</h1>

      <section className="rounded-lg border border-rule bg-paper-raised">
        <table className="ledger-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Office</th>
              <th className="text-right">Particulars</th>
              <th className="text-right">ORs issued</th>
              <th className="text-right">Total collected</th>
            </tr>
          </thead>
          <tbody>
            {offices.map((o) => {
              const t = totalsByCode[o.code];
              return (
                <tr key={o.code}>
                  <td className="text-brass">{o.code}</td>
                  <td>{o.name}</td>
                  <td className="text-right text-ink-soft">{particularCountByCode[o.code] || 0}</td>
                  <td className="amount text-right">{t ? t.count : 0}</td>
                  <td className="amount text-right">{peso(t ? t.amount : 0)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
