import { createFileRoute } from "@tanstack/react-router";
import { isCronAuthorized, runProviderHealthcheck } from "@/lib/tiktok/healthcheck.server";
import { errorResponse, jsonResponse, optionsResponse } from "@/lib/tiktok/http";

export const Route = createFileRoute("/api/public/hooks/healthcheck")({
  server: {
    handlers: {
      OPTIONS: async ({ request }) => optionsResponse(request),
      POST: async ({ request }) => {
        if (!(await isCronAuthorized(request))) {
          return jsonResponse(request, { ok: false, error: "INTERNAL_ERROR", message: "No autorizado." }, 401);
        }
        try {
          const health = await runProviderHealthcheck();
          return jsonResponse(request, health);
        } catch (error) {
          return errorResponse(request, error);
        }
      },
    },
  },
});
