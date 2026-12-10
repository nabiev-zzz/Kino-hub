import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const configuredKey = process.env.ADMIN_API_KEY;
  if (!configuredKey || configuredKey.length < 32) {
    return NextResponse.json({ error: "Admin server key is not configured." }, { status: 503 });
  }

  const body = await request.json().catch(() => null) as { key?: unknown } | null;
  if (!body || typeof body.key !== "string") {
    return NextResponse.json({ error: "Admin key is required." }, { status: 400 });
  }

  const expected = Buffer.from(configuredKey);
  const supplied = Buffer.from(body.key);
  const { timingSafeEqual } = await import("node:crypto");
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
    return NextResponse.json({ error: "Kalit noto‘g‘ri." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set("kinohub_admin_key", body.key, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set("kinohub_admin_key", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  return response;
}
