import { getParticulars, getOffices } from "@/lib/store";
import SearchBox from "@/components/SearchBox";

export default async function ParticularsPage({ searchParams }) {
  const sp = await searchParams;
  const q = (sp.q || "").toLowerCase();

  const offices = getOffices();
  const officeNames = Object.fromEntries(offices.map((o) => [o.code, o.name]));
  let particulars = getParticulars();
  if (q) {
    particulars = particulars.filter(
      (p) => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)
    );
  }

  const byOffice = {};
  for (const p of particulars) {
    byOffice[p.office] = byOffice[p.office] || [];
    byOffice[p.office].push(p);
  }
  const officeCodes = Object.keys(byOffice).sort();

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl text-ink">Particulars</h1>
          <p className="text-sm text-ink-soft">
            Consolidated fee &amp; account catalog — merges the legacy particulars and UACS
            tables into one reference, each still showing its old chart-of-accounts code.
          </p>
        </div>
        <SearchBox placeholder="Search particulars..." />
      </div>

      {officeCodes.map((code) => (
        <section key={code} className="rounded-lg border border-rule bg-paper-raised">
          <h2 className="border-b border-rule px-5 py-3 font-display text-lg text-ink">
            {officeNames[code] || code}
          </h2>
          <table className="ledger-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Particular</th>
                <th>UACS account</th>
                <th>Legacy account</th>
              </tr>
            </thead>
            <tbody>
              {byOffice[code].map((p) => (
                <tr key={p.id}>
                  <td className="text-brass">{p.id}</td>
                  <td>{p.name}</td>
                  <td className="text-ink-soft">{p.uacsAccount || "—"}</td>
                  <td className="text-ink-soft">{p.oldAccount || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}

      {particulars.length === 0 && (
        <p className="rounded-lg border border-rule bg-paper-raised p-8 text-center text-sm text-ink-soft">
          No particulars match this search.
        </p>
      )}
    </div>
  );
}
