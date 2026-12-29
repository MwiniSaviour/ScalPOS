import type { NextRequest } from "next/server";

const WINDOWS_INSTALLER_URL =
  "https://github.com/MwiniSaviour/ScalPOS/releases/latest/download/ScalFin-win-x64.exe";
const WINDOWS_INSTALLER_NAME = "ScalFin-win-x64.exe";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function upstreamHeaders(request: NextRequest): HeadersInit | undefined {
  const range = request.headers.get("range");
  return range ? { Range: range } : undefined;
}

function downloadHeaders(upstream: Response): Headers {
  const headers = new Headers({
    "Content-Type":
      upstream.headers.get("content-type") ?? "application/octet-stream",
    "Content-Disposition": `attachment; filename="${WINDOWS_INSTALLER_NAME}"`,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store",
  });
  for (const name of [
    "content-length",
    "content-range",
    "accept-ranges",
    "etag",
    "last-modified",
  ]) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  return headers;
}

async function fetchInstaller(request: NextRequest, method: "GET" | "HEAD") {
  try {
    return await fetch(WINDOWS_INSTALLER_URL, {
      method,
      headers: upstreamHeaders(request),
      redirect: "follow",
      cache: "no-store",
    });
  } catch (error) {
    console.error("Windows installer download failed", error);
    return null;
  }
}

export async function GET(request: NextRequest) {
  const upstream = await fetchInstaller(request, "GET");
  if (!upstream) {
    return new Response("The Windows installer is temporarily unavailable.", {
      status: 502,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  if (!upstream.ok && upstream.status !== 416) {
    return new Response("The Windows installer is temporarily unavailable.", {
      status: 502,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  return new Response(upstream.body, {
    status: upstream.status,
    headers: downloadHeaders(upstream),
  });
}

export async function HEAD(request: NextRequest) {
  const upstream = await fetchInstaller(request, "HEAD");
  if (!upstream || (!upstream.ok && upstream.status !== 416)) {
    return new Response(null, { status: 502 });
  }
  return new Response(null, {
    status: upstream.status,
    headers: downloadHeaders(upstream),
  });
}
