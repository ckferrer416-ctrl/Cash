import { getCollections, getOffices, getParticulars } from "@/lib/store";
import { getCurrentUser } from "@/lib/auth";
import { peso, formatDate } from "@/lib/format";
import CollectionsClient from "@/components/CollectionsClient";
import VoidButton from "@/components/VoidButton";

export default async function CollectionsPage({ searchParams }) {
  const sp = await searchParams;
  const office = sp.office || "";
  const q = sp.q || "";

  const [offices, particulars, user] = await Promise.all([
    getOffices(),
    getParticulars(),
    getCurrentUser(),
  ]);
  const rows = getCollections({ office: office || undefined, q: q || undefined }).slice(0, 100);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <h1 className="font-display text-2xl text-ink">Collections</h1>

      <CollectionsClient offices={offices} particulars={particulars} currentUsername={user?.sub} />

      <section className="rounded-lg border border-rule bg-paper-raised">
        <table className="ledger-table">
          <thead>
            <tr>
              <th>OR No.</th>
              <th>Date</th>
              <th>Payor</th>
              <th>Office</th>
              <th>Particulars</th>
              <th className="text-right">Amount</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id} className={c.voided ? "opacity-40" : ""}>
                <td className="amount text-brass">{c.orNumber}</td>
                <td className="whitespace-nowrap">{formatDate(c.orDate)}</td>
                <td className="max-w-[16rem] truncate" title={c.payor}>
                  {c.payor}
                </td>
                <td>{c.office}</td>
                <td className="max-w-[12rem] truncate text-ink-soft">
                  {c.lineItems.map((li) => li.particularId).join(", ")}
                </td>
                <td className="amount text-right">{peso(c.total)}</td>
                <td className="text-right">
                  {c.voided ? (
                    <span className="text-xs text-stamp">Voided</span>
                  ) : (
                    <VoidButton id={c.id} />
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center font-sans text-sm text-ink-soft">
                  No collections match this search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
