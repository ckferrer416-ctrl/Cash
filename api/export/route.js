import { getCurrentUser } from "@/lib/auth";
import { getCollections, getParticularById } from "@/lib/store";

function csvEscape(value) {
  const s = String(value ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return new Response("Not signed in.", { status: 401 });
  }

  const rows = getCollections({ includeVoided: false });
  const header = ["OR Number", "Date", "Payor", "Office", "Particulars", "Total", "Collector"];
  const lines = [header.join(",")];

  for (const c of rows) {
    const particularNames = c.lineItems
      .map((li) => getParticularById(li.particularId)?.name || li.particularId)
      .join("; ");
    lines.push(
      [c.orNumber, c.orDate, c.payor, c.office, particularNames, c.total.toFixed(2), c.collector]
        .map(csvEscape)
        .join(",")
    );
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="collections-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
