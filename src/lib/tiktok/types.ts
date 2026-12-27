export const MEDIA_KINDS = ["video", "audio", "images"] as const;
export const DOWNLOAD_KINDS = ["hd", "normal", "audio", "image"] as const;

export type MediaKind = (typeof MEDIA_KINDS)[number];
export type DownloadKind = (typeof DOWNLOAD_KINDS)[number];
export type ProviderName = "tiktokio" | "ssstik" | "tikwm";

export interface VideoInfo {
  hd: string | null;
  normal: string | null;
  thumbnail: string | null;
  author: string | null;
  title: string | null;
  duration: number | null;
}

export interface ResolvedPayload {
  video: VideoInfo;
  audio: string | null;
  images: string[];
}

export interface StoredVideo {
  tiktok_id: string;
  source_url: string;
  payload: ResolvedPayload;
  provider: ProviderName;
  expires_at: string;
}

export interface ResolveSuccess extends ResolvedPayload {
  ok: true;
  provider: ProviderName;
  tiktok_id: string;
  source_url: string;
  expires_at: string;
}

export type ApiErrorCode =
  | "INVALID_URL"
  | "INVALID_KIND"
  | "INVALID_PROFILE"
  | "RATE_LIMIT"
  | "NOT_FOUND"
  | "PROVIDERS_DOWN"
  | "INTERNAL_ERROR";

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;

  constructor(code: ApiErrorCode, status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

export function isMediaKind(value: unknown): value is MediaKind {
  return typeof value === "string" && MEDIA_KINDS.includes(value as MediaKind);
}

export function isDownloadKind(value: unknown): value is DownloadKind {
  return typeof value === "string" && DOWNLOAD_KINDS.includes(value as DownloadKind);
}

export function payloadSupportsKind(payload: ResolvedPayload, kind: MediaKind): boolean {
  if (kind === "video") return Boolean(payload.video.hd || payload.video.normal);
  if (kind === "audio") return Boolean(payload.audio);
  return payload.images.length > 0;
}

export function toResolveSuccess(stored: StoredVideo): ResolveSuccess {
  return {
    ok: true,
    provider: stored.provider,
    tiktok_id: stored.tiktok_id,
    source_url: stored.source_url,
    expires_at: stored.expires_at,
    video: stored.payload.video,
    audio: stored.payload.audio,
    images: stored.payload.images,
  };
}
