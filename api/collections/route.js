import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { addCollection } from "@/lib/store";

export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body || !body.payor || !body.office) {
    return NextResponse.json({ error: "Payor and office are required." }, { status: 400 });
  }

  try {
    const record = addCollection({
      payor: body.payor,
      office: body.office,
      orDate: body.orDate,
      lineItems: body.lineItems,
      collector: body.collector || user.sub,
      cashier: body.cashier || user.sub,
    });
    return NextResponse.json(record, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Couldn't save this collection." }, { status: 500 });
  }
}
