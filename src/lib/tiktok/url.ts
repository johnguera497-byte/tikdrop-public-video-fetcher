import { ApiError } from "./types";

export const TIKTOK_URL_PATTERN = /^https?:\/\/(www\.|vm\.|vt\.)?tiktok\.com\//;
const CHROME_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export function extractTiktokId(url: string): string | null {
  return url.match(/(?:video|photo)\/(\d+)/)?.[1] ?? null;
}

export function isValidTiktokUrl(url: string): boolean {
  return TIKTOK_URL_PATTERN.test(url);
}

export async function normalizeTiktokUrl(
  input: string,
  fetchImpl: typeof fetch = fetch,
): Promise<{ url: string; id: string }> {
  if (!isValidTiktokUrl(input)) {
    throw new ApiError("INVALID_URL", 400, "La URL debe pertenecer a TikTok.");
  }

  let current = input;
  const isShortLink = /^https?:\/\/(vm|vt)\.tiktok\.com\//.test(current);
  if (isShortLink) {
    for (let redirects = 0; redirects < 6; redirects += 1) {
      const response = await fetchImpl(current, {
        redirect: "manual",
        signal: AbortSignal.timeout(12000),
        headers: { "User-Agent": CHROME_UA, Accept: "text/html,application/xhtml+xml" },
      });
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (!location) break;
        current = new URL(location, current).toString();
        if (!isValidTiktokUrl(current)) {
          throw new ApiError("INVALID_URL", 400, "La redirección no apunta a TikTok.");
        }
        continue;
      }
      if (response.url && isValidTiktokUrl(response.url)) current = response.url;
      break;
    }
  }

  const id = extractTiktokId(current);
  if (!id) throw new ApiError("INVALID_URL", 400, "No se encontró un video o foto público.");
  return { url: current, id };
}

function isPrivateIpv4(hostname: string): boolean {
  const parts = hostname.split(".").map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
    return false;
  }
  const [a = 0, b = 0] = parts;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    a >= 224
  );
}

function isPrivateIpv6(hostname: string): boolean {
  const value = hostname.toLowerCase();
  return (
    value === "::1" ||
    value === "::" ||
    value.startsWith("fc") ||
    value.startsWith("fd") ||
    value.startsWith("fe8") ||
    value.startsWith("fe9") ||
    value.startsWith("fea") ||
    value.startsWith("feb") ||
    value.startsWith("::ffff:127.") ||
    value.startsWith("::ffff:10.") ||
    value.startsWith("::ffff:192.168.")
  );
}

export function assertPublicMediaUrl(value: string, base?: string): URL {
  let url: URL;
  try {
    url = new URL(value, base);
  } catch {
    throw new ApiError("PROVIDERS_DOWN", 502, "El proveedor devolvió un enlace inválido.");
  }
  const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  const forbiddenName =
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname === "metadata.google.internal";
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    forbiddenName ||
    isPrivateIpv4(hostname) ||
    isPrivateIpv6(hostname)
  ) {
    throw new ApiError("PROVIDERS_DOWN", 502, "El destino del medio no es público y seguro.");
  }
  return url;
}
