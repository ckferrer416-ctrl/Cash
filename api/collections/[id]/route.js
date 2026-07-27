import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { voidCollection } from "@/lib/store";

export async function PATCH(request, { params }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => ({}));

  if (body.action !== "void") {
    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  }

  try {
    const record = voidCollection(id);
    return NextResponse.json(record);
  } catch (err) {
    return NextResponse.json({ error: err.message || "Couldn't update this collection." }, { status: 404 });
  }
}
