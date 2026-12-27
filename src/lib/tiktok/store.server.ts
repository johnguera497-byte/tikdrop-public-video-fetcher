import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Json } from "@/integrations/supabase/types";
import type { MediaKind, ProviderName, ResolvedPayload, StoredVideo } from "./types";

export interface HealthRecord {
  provider: ProviderName;
  ok: boolean;
  latency_ms: number;
}

export interface TikdropStore {
  getVideo(id: string): Promise<StoredVideo | null>;
  saveVideo(video: StoredVideo): Promise<void>;
  logHealth(record: HealthRecord): Promise<void>;
  logDownload(id: string, provider: ProviderName, kind: MediaKind | string): Promise<void>;
  consumeRateLimit(ip: string, windowStart: string): Promise<number>;
  getSetting(key: string): Promise<string | null>;
  setSetting(key: string, value: string): Promise<void>;
}

function isProvider(value: unknown): value is ProviderName {
  return value === "tiktokio" || value === "ssstik" || value === "tikwm";
}

function isPayload(value: unknown): value is ResolvedPayload {
  if (!value || typeof value !== "object") return false;
  const payload = value as Record<string, unknown>;
  const video = payload["video"];
  if (!video || typeof video !== "object" || !Array.isArray(payload["images"])) return false;
  const v = video as Record<string, unknown>;
  return ["hd", "normal", "thumbnail", "author", "title"].every((key) => v[key] === null || typeof v[key] === "string") &&
    (v["duration"] === null || typeof v["duration"] === "number") &&
    (payload["audio"] === null || typeof payload["audio"] === "string") &&
    payload["images"].every((image) => typeof image === "string");
}

export const supabaseStore: TikdropStore = {
  async getVideo(id) {
    const { data, error } = await supabaseAdmin.from("videos").select("*").eq("tiktok_id", id).gt("expires_at", new Date().toISOString()).maybeSingle();
    if (error) throw error;
    if (!data || !isPayload(data.payload) || !isProvider(data.provider) || !data.source_url) return null;
    return { tiktok_id: data.tiktok_id, source_url: data.source_url, payload: data.payload, provider: data.provider, expires_at: data.expires_at };
  },
  async saveVideo(video) {
    const { error } = await supabaseAdmin.from("videos").upsert({
      tiktok_id: video.tiktok_id,
      source_url: video.source_url,
      payload: video.payload as unknown as Json,
      provider: video.provider,
      expires_at: video.expires_at,
    }, { onConflict: "tiktok_id" });
    if (error) throw error;
  },
  async logHealth(record) {
    const { error } = await supabaseAdmin.from("provider_health").insert(record);
    if (error) throw error;
  },
  async logDownload(id, provider, kind) {
    const { error } = await supabaseAdmin.from("downloads").insert({ tiktok_id: id, provider, kind });
    if (error) throw error;
  },
  async consumeRateLimit(ip, windowStart) {
    const { data, error } = await supabaseAdmin.rpc("consume_rate_limit", { p_ip: ip, p_window_start: windowStart });
    if (error) throw error;
    return data;
  },
  async getSetting(key) {
    const { data, error } = await supabaseAdmin.from("settings").select("value").eq("key", key).maybeSingle();
    if (error) throw error;
    return data?.value ?? null;
  },
  async setSetting(key, value) {
    const { error } = await supabaseAdmin.from("settings").upsert({ key, value });
    if (error) throw error;
  },
};
