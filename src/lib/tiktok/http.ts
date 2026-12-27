import { ApiError, type ApiErrorCode } from "./types";

const PREVIEW_ORIGIN = "https://id-preview--11fe0e43-8ac5-4e7e-9d69-5d83d700f597.lovable.app";
const LOCAL_ORIGINS = ["http://localhost:8080", "http://localhost:3000", "http://127.0.0.1:8080"];

function allowedOrigins(request: Request): Set<string> {
  const configured = (process.env["ALLOWED_ORIGINS"] ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  const publicOrigin = process.env["PUBLIC_SITE_URL"]?.trim();
  return new Set([
    PREVIEW_ORIGIN,
    ...LOCAL_ORIGINS,
    ...configured,
    ...(publicOrigin ? [publicOrigin] : []),
    new URL(request.url).origin,
  ]);
}

export function corsHeaders(request: Request): HeadersInit {
  const origin = request.headers.get("origin");
  const headers = new Headers({ Vary: "Origin" });
  if (origin && allowedOrigins(request).has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
    headers.set("Access-Control-Max-Age", "600");
  }
  return headers;
}

export function jsonResponse(
  request: Request,
  body: unknown,
  status = 200,
  extraHeaders?: HeadersInit,
): Response {
  const headers = new Headers(corsHeaders(request));
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set("Cache-Control", "no-store");
  if (extraHeaders) new Headers(extraHeaders).forEach((value, key) => headers.set(key, value));
  return new Response(JSON.stringify(body), { status, headers });
}

export function errorResponse(request: Request, error: unknown): Response {
  if (error instanceof ApiError) {
    return jsonResponse(request, { ok: false, error: error.code, message: error.message }, error.status);
  }
  console.error(error);
  const code: ApiErrorCode = "INTERNAL_ERROR";
  return jsonResponse(request, { ok: false, error: code, message: "Error interno." }, 500);
}

export function optionsResponse(request: Request): Response {
  const origin = request.headers.get("origin");
  if (origin && !new Headers(corsHeaders(request)).has("Access-Control-Allow-Origin")) {
    return jsonResponse(request, { ok: false, error: "INTERNAL_ERROR", message: "Origen no permitido." }, 403);
  }
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return (
    request.headers.get("cf-connecting-ip")?.trim() ||
    forwarded ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}
