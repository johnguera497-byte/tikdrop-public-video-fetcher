import { createFileRoute } from "@tanstack/react-router";
import { ApiError } from "@/lib/tiktok/types";
import { errorResponse, getClientIp, jsonResponse, optionsResponse } from "@/lib/tiktok/http";
import { resolvePublicProfile } from "@/lib/tiktok/providers.server";
import { supabaseStore } from "@/lib/tiktok/store.server";

export const Route = createFileRoute("/api/resolve-profile")({
  server: {
    handlers: {
      OPTIONS: async ({ request }) => optionsResponse(request),
      POST: async ({ request }) => {
        try {
          const body: unknown = await request.json();
          const raw = body && typeof body === "object" ? (body as Record<string, unknown>)["user"] : undefined;
          const user = typeof raw === "string" ? raw.replace(/^@/, "") : "";
          if (!/^[A-Za-z0-9._-]{1,32}$/.test(user)) throw new ApiError("INVALID_PROFILE", 400, "Usuario de TikTok inválido.");
          const windowStart = new Date(Math.floor(Date.now() / 60000) * 60000).toISOString();
          const hits = await supabaseStore.consumeRateLimit(getClientIp(request), windowStart);
          if (hits > 20) throw new ApiError("RATE_LIMIT", 429, "Has superado 20 solicitudes por minuto.");
          const started = performance.now();
          try {
            const posts = await resolvePublicProfile(user);
            await supabaseStore.logHealth({ provider: "tiktokio", ok: true, latency_ms: Math.round(performance.now() - started) }).catch(() => undefined);
            if (posts.length === 0) throw new ApiError("NOT_FOUND", 404, "No se encontraron publicaciones públicas.");
            return jsonResponse(request, { ok: true, posts });
          } catch (error) {
            if (error instanceof ApiError) throw error;
            await supabaseStore.logHealth({ provider: "tiktokio", ok: false, latency_ms: Math.round(performance.now() - started) }).catch(() => undefined);
            throw new ApiError("PROVIDERS_DOWN", 502, "No se pudo cargar el perfil público.");
          }
        } catch (error) {
          return errorResponse(request, error);
        }
      },
    },
  },
});
