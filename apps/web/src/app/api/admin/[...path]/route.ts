import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function proxy(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const key = request.cookies.get("kinohub_admin_key")?.value;
  if (!key) return NextResponse.json({ error: "Admin login required." }, { status: 401 });

  const base = process.env.KINOHUB_API_URL;
  if (!base) return NextResponse.json({ error: "KINOHUB_API_URL is not configured." }, { status: 503 });

  const { path } = await context.params;
  const safePath = path.map((part) => encodeURIComponent(part)).join("/");
  const url = new URL(`/api/v1/admin/${safePath}`, base);
  request.nextUrl.searchParams.forEach((value, name) => url.searchParams.append(name, value));

  const headers = new Headers({ "x-admin-key": key });
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  const method = request.method;
  const body = method === "GET" || method === "HEAD" ? undefined : await request.text();

  try {
    const upstream = await fetch(url, { method, headers, body, cache: "no-store" });
    const payload = await upstream.text();
    return new NextResponse(payload, {
      status: upstream.status,
      headers: { "content-type": upstream.headers.get("content-type") ?? "application/json", "cache-control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "KinoHub API bilan bog‘lanib bo‘lmadi." }, { status: 502 });
  }
}

export const GET = proxy;
export const POST = proxy;
export const PATCH = proxy;
