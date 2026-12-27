import { extractProviderHtml, parseProviderHtml } from "./html";
import { assertPublicMediaUrl } from "./url";
import type { MediaKind, ProviderName, ResolvedPayload } from "./types";

export const PROVIDER_ORDER = ["tiktokio", "ssstik", "tikwm"] as const;
const CHROME_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export class ProviderError extends Error {
  readonly status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.name = "ProviderError";
    this.status = status;
  }
}

function providerHeaders(provider: ProviderName): Record<string, string> {
  const origin = provider === "tikwm" ? "https://www.tikwm.com" : `https://${provider === "tiktokio" ? "tiktokio.com" : "ssstik.io"}`;
  return {
    "User-Agent": CHROME_UA,
    Origin: origin,
    Referer: `${origin}/`,
    Accept: "*/*",
  };
}

async function responseText(response: Response): Promise<string> {
  if (!response.ok) throw new ProviderError(`Proveedor respondió ${response.status}.`, response.status);
  return response.text();
}

async function tiktokio(url: string, fetchImpl: typeof fetch): Promise<ResolvedPayload> {
  const response = await fetchImpl("https://tiktokio.com/api-tik/html", {
    method: "POST",
    signal: AbortSignal.timeout(12000),
    headers: { ...providerHeaders("tiktokio"), "Content-Type": "application/json" },
    body: JSON.stringify({ vid: url, prefix: "tiktokio.com" }),
  });
  const html = extractProviderHtml(await responseText(response));
  return parseProviderHtml(html, url, "tiktokio");
}

function cookiesFrom(response: Response): string {
  const headers = response.headers as Headers & { getSetCookie?: () => string[] };
  const cookies = headers.getSetCookie?.() ?? [];
  const fallback = response.headers.get("set-cookie");
  const all = cookies.length > 0 ? cookies : fallback ? [fallback] : [];
  return all.map((cookie) => cookie.split(";")[0]?.trim()).filter(Boolean).join("; ");
}

async function ssstik(url: string, fetchImpl: typeof fetch): Promise<ResolvedPayload> {
  const landing = await fetchImpl("https://ssstik.io/es", {
    signal: AbortSignal.timeout(12000),
    headers: providerHeaders("ssstik"),
  });
  const landingHtml = await responseText(landing);
  const token = landingHtml.match(/&quot;tt&quot;:&quot;([^&]+)&quot;/)?.[1];
  if (!token) throw new ProviderError("ssstik no devolvió su token público.");
  const body = new URLSearchParams({ id: url, tt: token });
  const response = await fetchImpl("https://ssstik.io/abc?url=dl", {
    method: "POST",
    signal: AbortSignal.timeout(12000),
    headers: {
      ...providerHeaders("ssstik"),
      "Content-Type": "application/x-www-form-urlencoded",
      "hx-request": "true",
      "hx-target": "target",
      Cookie: cookiesFrom(landing),
      Referer: "https://ssstik.io/es",
    },
    body: body.toString(),
  });
  return parseProviderHtml(extractProviderHtml(await responseText(response)), url, "ssstik");
}

function stringValue(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function mediaValue(value: unknown): string | null {
  const text = stringValue(value);
  if (!text) return null;
  try {
    return assertPublicMediaUrl(text, "https://www.tikwm.com/").toString();
  } catch {
    return null;
  }
}

async function tikwm(url: string, fetchImpl: typeof fetch): Promise<ResolvedPayload> {
  const response = await fetchImpl(`https://www.tikwm.com/api/?url=${encodeURIComponent(url)}`, {
    signal: AbortSignal.timeout(12000),
    headers: providerHeaders("tikwm"),
  });
  const body = await responseText(response);
  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    throw new ProviderError("tikwm no devolvió JSON.");
  }
  if (!parsed || typeof parsed !== "object") throw new ProviderError("Respuesta inválida de tikwm.");
  const root = parsed as Record<string, unknown>;
  if (root["code"] !== 0 || !root["data"] || typeof root["data"] !== "object") {
    throw new ProviderError("tikwm no resolvió el contenido.");
  }
  const data = root["data"] as Record<string, unknown>;
  const author = data["author"] && typeof data["author"] === "object" ? data["author"] as Record<string, unknown> : {};
  const images = Array.isArray(data["images"])
    ? data["images"].map(mediaValue).filter((value): value is string => Boolean(value))
    : [];
  const durationValue = data["duration"];
  const duration = typeof durationValue === "number" ? durationValue : Number(durationValue) || null;
  return {
    video: {
      hd: mediaValue(data["hdplay"]),
      normal: mediaValue(data["play"]),
      thumbnail: mediaValue(data["cover"]) ?? mediaValue(data["origin_cover"]),
      author: stringValue(author["nickname"]) ?? stringValue(author["unique_id"]),
      title: stringValue(data["title"]),
      duration,
    },
    audio: mediaValue(data["music"]),
    images: [...new Set(images)],
  };
}

export async function resolveWithProvider(
  provider: ProviderName,
  url: string,
  kind: MediaKind,
  fetchImpl: typeof fetch = fetch,
): Promise<ResolvedPayload> {
  const payload = provider === "tiktokio" ? await tiktokio(url, fetchImpl) : provider === "ssstik" ? await ssstik(url, fetchImpl) : await tikwm(url, fetchImpl);
  const supported = kind === "video" ? Boolean(payload.video.hd || payload.video.normal) : kind === "audio" ? Boolean(payload.audio) : payload.images.length > 0;
  if (!supported) throw new ProviderError(`${provider} no devolvió el tipo ${kind}.`);
  return payload;
}

export interface ProfilePost {
  tiktok_id: string;
  thumb: string | null;
  video: string;
}

export async function resolvePublicProfile(
  user: string,
  fetchImpl: typeof fetch = fetch,
): Promise<ProfilePost[]> {
  const response = await fetchImpl("https://tiktokio.com/api-tik/profile/html", {
    method: "POST",
    signal: AbortSignal.timeout(12000),
    headers: { ...providerHeaders("tiktokio"), "Content-Type": "application/json" },
    body: JSON.stringify({ user, prefix: "tiktokio.com" }),
  });
  const html = extractProviderHtml(await responseText(response));
  const posts: ProfilePost[] = [];
  const seen = new Set<string>();
  for (const match of html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = match[1];
    const body = match[2] ?? "";
    if (!href) continue;
    const id = href.match(/(?:video|photo)\/(\d+)/)?.[1];
    if (!id || seen.has(id)) continue;
    const fullUrl = href.startsWith("http") ? href : `https://www.tiktok.com/@${user}/video/${id}`;
    const thumbRaw = body.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i)?.[1];
    let thumb: string | null = null;
    if (thumbRaw) {
      try { thumb = assertPublicMediaUrl(thumbRaw, "https://tiktokio.com/").toString(); } catch { thumb = null; }
    }
    seen.add(id);
    posts.push({ tiktok_id: id, thumb, video: fullUrl });
  }
  return posts;
}
