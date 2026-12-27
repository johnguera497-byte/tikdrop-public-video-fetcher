import { fetchMediaStream } from "./media.server";
import { ProviderError, PROVIDER_ORDER, resolveWithProvider } from "./providers.server";
import { supabaseStore, type TikdropStore } from "./store.server";
import {
  ApiError,
  isDownloadKind,
  isMediaKind,
  payloadSupportsKind,
  toResolveSuccess,
  type MediaKind,
  type ProviderName,
  type ResolveSuccess,
  type StoredVideo,
} from "./types";
import { isValidTiktokUrl, normalizeTiktokUrl } from "./url";

const CACHE_MS = 90 * 60 * 1000;
const RATE_LIMIT = 20;

interface ServiceDependencies {
  store: TikdropStore;
  fetchImpl?: typeof fetch;
  now?: () => number;
}

export interface ResolveInput {
  url?: unknown;
  kind?: unknown;
}

export function createTikdropService(dependencies: ServiceDependencies) {
  const memory = new Map<string, StoredVideo>();
  const fetchImpl = dependencies.fetchImpl ?? fetch;
  const now = dependencies.now ?? Date.now;

  async function readCache(id: string, kind: MediaKind): Promise<StoredVideo | null> {
    const inMemory = memory.get(id);
    if (inMemory && new Date(inMemory.expires_at).getTime() > now() && payloadSupportsKind(inMemory.payload, kind)) {
      return inMemory;
    }
    if (inMemory) memory.delete(id);
    try {
      const stored = await dependencies.store.getVideo(id);
      if (stored && new Date(stored.expires_at).getTime() > now() && payloadSupportsKind(stored.payload, kind)) {
        memory.set(id, stored);
        return stored;
      }
    } catch (error) {
      console.error("No se pudo leer la caché persistente", error);
    }
    return null;
  }

  async function resolve(input: ResolveInput, ip: string): Promise<ResolveSuccess> {
    if (typeof input.url !== "string" || !isValidTiktokUrl(input.url)) {
      throw new ApiError("INVALID_URL", 400, "Introduce una URL pública válida de TikTok.");
    }
    if (!isMediaKind(input.kind)) {
      throw new ApiError("INVALID_KIND", 400, "El tipo debe ser video, audio o images.");
    }
    const kind = input.kind;
    const windowStart = new Date(Math.floor(now() / 60000) * 60000).toISOString();
    const hits = await dependencies.store.consumeRateLimit(ip, windowStart);
    if (hits > RATE_LIMIT) throw new ApiError("RATE_LIMIT", 429, "Has superado 20 solicitudes por minuto.");

    const normalized = await normalizeTiktokUrl(input.url, fetchImpl);
    const cached = await readCache(normalized.id, kind);
    if (cached) return toResolveSuccess(cached);

    let sawNotFound = false;
    for (const provider of PROVIDER_ORDER) {
      const started = performance.now();
      try {
        const payload = await resolveWithProvider(provider, normalized.url, kind, fetchImpl);
        await dependencies.store.logHealth({ provider, ok: true, latency_ms: Math.round(performance.now() - started) }).catch(() => undefined);
        const stored: StoredVideo = {
          tiktok_id: normalized.id,
          source_url: normalized.url,
          payload,
          provider,
          expires_at: new Date(now() + CACHE_MS).toISOString(),
        };
        try {
          await dependencies.store.saveVideo(stored);
        } catch (error) {
          console.error("No se pudo guardar el video", error);
          throw new ApiError("INTERNAL_ERROR", 500, "No se pudo preparar la descarga.");
        }
        memory.set(normalized.id, stored);
        await dependencies.store.logDownload(normalized.id, provider, kind).catch(() => undefined);
        return toResolveSuccess(stored);
      } catch (error) {
        if (error instanceof ApiError) throw error;
        if (error instanceof ProviderError && error.status === 404) sawNotFound = true;
        await dependencies.store.logHealth({ provider, ok: false, latency_ms: Math.round(performance.now() - started) }).catch(() => undefined);
      }
    }
    if (sawNotFound) throw new ApiError("NOT_FOUND", 404, "El contenido no está disponible públicamente.");
    throw new ApiError("PROVIDERS_DOWN", 502, "Los proveedores no pudieron resolver este contenido.");
  }

  async function download(id: string, kindValue: unknown, indexValue: unknown): Promise<Response> {
    if (!/^\d{5,30}$/.test(id)) throw new ApiError("INVALID_URL", 400, "Identificador inválido.");
    if (!isDownloadKind(kindValue)) throw new ApiError("INVALID_KIND", 400, "Tipo de descarga inválido.");
    const index = typeof indexValue === "number" ? indexValue : Number(indexValue ?? 0);
    if (!Number.isInteger(index) || index < 0 || index > 100) throw new ApiError("INVALID_KIND", 400, "Índice inválido.");
    const stored = memory.get(id) ?? await dependencies.store.getVideo(id);
    if (!stored || new Date(stored.expires_at).getTime() <= now()) {
      throw new ApiError("NOT_FOUND", 404, "La descarga expiró. Vuelve a resolver el enlace.");
    }
    const url = kindValue === "image" ? stored.payload.images[index] : kindValue === "audio" ? stored.payload.audio : stored.payload.video[kindValue];
    if (!url) throw new ApiError("NOT_FOUND", 404, "Ese formato no está disponible.");
    const response = await fetchMediaStream(url, id, kindValue, fetchImpl);
    await dependencies.store.logDownload(id, stored.provider, kindValue).catch(() => undefined);
    return response;
  }

  return { resolve, download };
}

export const tikdropService = createTikdropService({ store: supabaseStore });
