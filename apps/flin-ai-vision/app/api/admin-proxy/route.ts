import { NextResponse } from "next/server";

type QueryParams = Record<string, string | number | boolean | undefined | null>;

function resolveBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";
}

function buildUrl(baseUrl: string, path: string, query?: QueryParams): string {
  const base = baseUrl.replace(/\/$/, "");
  const full = `${base}${path.startsWith("/") ? path : `/${path}`}`;
  if (!query) return full;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `${full}?${qs}` : full;
}

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const searchParams = url.searchParams;
  const path = searchParams.get("path") || "/";
  const query: Record<string, string> = {};
  searchParams.forEach((v, k) => {
    if (k === "path") return;
    query[k] = v;
  });
  const target = buildUrl(resolveBaseUrl(), path, query);
  const res = await fetch(target, { cache: "no-store" });
  const headers = new Headers(res.headers);
  // Remove hop-by-hop headers if present
  headers.delete("content-encoding");
  const body = await res.arrayBuffer();
  return new NextResponse(body, { status: res.status, headers });
}
