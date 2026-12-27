import { assertPublicMediaUrl } from "./url";
import type { ProviderName, ResolvedPayload } from "./types";

export function decodeHtml(value: string): string {
  const named: Record<string, string> = {
    amp: "&",
    quot: '"',
    apos: "'",
    lt: "<",
    gt: ">",
  };
  return value
    .replace(/\\\//g, "/")
    .replace(/&(#x[0-9a-f]+|#\d+|amp|quot|apos|lt|gt);/gi, (entity, code: string) => {
      const lower = code.toLowerCase();
      if (lower.startsWith("#x")) return String.fromCodePoint(Number.parseInt(lower.slice(2), 16));
      if (lower.startsWith("#")) return String.fromCodePoint(Number.parseInt(lower.slice(1), 10));
      return named[lower] ?? entity;
    });
}

function safeMedia(value: string, base: string): string | null {
  try {
    return assertPublicMediaUrl(decodeHtml(value), base).toString();
  } catch {
    return null;
  }
}

function firstMatch(html: string, pattern: RegExp): string | null {
  return html.match(pattern)?.[1]?.trim() ?? null;
}

function authorFromUrl(sourceUrl: string): string | null {
  return sourceUrl.match(/tiktok\.com\/@([^/]+)/i)?.[1] ?? null;
}

export function parseProviderHtml(
  input: string,
  sourceUrl: string,
  provider: Exclude<ProviderName, "tikwm">,
): ResolvedPayload {
  const html = decodeHtml(input);
  const base = provider === "tiktokio" ? "https://tiktokio.com/" : "https://ssstik.io/";
  const thumbnail = safeMedia(firstMatch(html, /<img\b[^>]*\bsrc=["']([^"']+)["']/i) ?? "", base);
  const title = firstMatch(html, /<h3\b[^>]*>([\s\S]*?)<\/h3>/i)?.replace(/<[^>]+>/g, "").trim() ?? null;
  const links: Array<{ url: string; context: string }> = [];
  const seen = new Set<string>();
  const anchorPattern = /<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi;
  for (const match of html.matchAll(anchorPattern)) {
    const raw = match[1];
    const index = match.index ?? 0;
    if (!raw) continue;
    const context = html.slice(index, index + 700).toLowerCase();
    const accepted =
      /\.(mp4|mp3)(?:$|\?)/i.test(raw) ||
      /\/api-tik\/download|\/download|\/video\/media\/|\/music\/|url=dl|mime_type=video_mp4|mime_type=audio|sf=\.mp3/i.test(raw);
    if (!accepted) continue;
    const hasWatermark = /watermark|marca de agua/i.test(context);
    const withoutWatermark = /without watermark|no watermark|sin marca(?: de agua)?/i.test(context);
    if (hasWatermark && !withoutWatermark) continue;
    const url = safeMedia(raw, base);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    links.push({ url, context });
  }

  const audio = links.find((link) => /\.mp3(?:$|\?)/i.test(link.url) || /\/music\/|mime_type=audio|sf=\.mp3/i.test(link.url))?.url ?? null;
  const videoLinks = links.filter((link) => link.url !== audio && !/\.mp3(?:$|\?)/i.test(link.url));
  const hd = videoLinks.find((link) => /\bhd\b|high quality|alta calidad|mime_type=video_mp4/i.test(link.context) || /[/?&_-]hd[/?&_-]/i.test(link.url))?.url ?? null;
  const normal = videoLinks.find((link) => link.url !== hd)?.url ?? videoLinks[0]?.url ?? null;

  const images: string[] = [];
  const grid = html.match(/<([a-z0-9]+)\b[^>]*class=["'][^"']*images-grid[^"']*["'][^>]*>([\s\S]*?)<\/\1>/i);
  if (grid?.[2]) {
    for (const match of grid[2].matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)) {
      const raw = match[1];
      if (!raw) continue;
      const url = safeMedia(raw, base);
      if (url && !images.includes(url)) images.push(url);
    }
  }

  return {
    video: { hd, normal, thumbnail, author: authorFromUrl(sourceUrl), title, duration: null },
    audio,
    images,
  };
}

export function extractProviderHtml(body: string): string {
  const trimmed = body.trim();
  if (trimmed.startsWith("<")) return trimmed;
  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (typeof parsed === "string") return parsed;
    if (parsed && typeof parsed === "object") {
      const record = parsed as Record<string, unknown>;
      for (const key of ["html", "data", "content", "result"]) {
        const value = record[key];
        if (typeof value === "string" && value.includes("<")) return value;
      }
    }
  } catch {
    return trimmed;
  }
  return trimmed;
}
