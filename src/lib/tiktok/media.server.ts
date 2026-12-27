import { ApiError, type DownloadKind } from "./types";
import { assertPublicMediaUrl } from "./url";

const CHROME_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function extension(kind: DownloadKind, contentType: string, url: string): string {
  if (kind === "audio") return "mp3";
  if (kind === "hd" || kind === "normal") return "mp4";
  if (contentType.includes("png")) return "png";
  if (contentType.includes("webp")) return "webp";
  return url.match(/\.(jpe?g|png|webp)(?:$|\?)/i)?.[1]?.toLowerCase().replace("jpeg", "jpg") ?? "jpg";
}

export async function fetchMediaStream(
  storedUrl: string,
  id: string,
  kind: DownloadKind,
  fetchImpl: typeof fetch = fetch,
): Promise<Response> {
  let current = assertPublicMediaUrl(storedUrl).toString();
  for (let redirect = 0; redirect < 6; redirect += 1) {
    const response = await fetchImpl(current, {
      redirect: "manual",
      signal: AbortSignal.timeout(12000),
      headers: { "User-Agent": CHROME_UA, Accept: "*/*", Referer: "https://www.tiktok.com/" },
    });
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) throw new ApiError("PROVIDERS_DOWN", 502, "Redirección de medio incompleta.");
      current = assertPublicMediaUrl(location, current).toString();
      continue;
    }
    if (!response.ok || !response.body) {
      throw new ApiError("PROVIDERS_DOWN", 502, "El proveedor no devolvió el archivo.");
    }
    const upstreamType = response.headers.get("content-type") ?? "application/octet-stream";
    if (upstreamType.includes("text/html")) {
      throw new ApiError("PROVIDERS_DOWN", 502, "El proveedor devolvió una página, no un archivo.");
    }
    const headers = new Headers({
      "Content-Type": upstreamType,
      "Content-Disposition": `attachment; filename="tikdrop-${id}.${extension(kind, upstreamType, current)}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    });
    const length = response.headers.get("content-length");
    if (length && /^\d+$/.test(length)) headers.set("Content-Length", length);
    return new Response(response.body, { status: 200, headers });
  }
  throw new ApiError("PROVIDERS_DOWN", 502, "Demasiadas redirecciones del proveedor.");
}
