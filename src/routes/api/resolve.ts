import { createFileRoute } from "@tanstack/react-router";
import { corsHeaders, errorResponse, getClientIp, jsonResponse, optionsResponse } from "@/lib/tiktok/http";
import { tikdropService } from "@/lib/tiktok/service.server";

export const Route = createFileRoute("/api/resolve")({
  server: {
    handlers: {
      OPTIONS: async ({ request }) => optionsResponse(request),
      POST: async ({ request }) => {
        try {
          const body: unknown = await request.json();
          const input = body && typeof body === "object" ? body as { url?: unknown; kind?: unknown } : {};
          const result = await tikdropService.resolve(input, getClientIp(request));
          return jsonResponse(request, result);
        } catch (error) {
          return errorResponse(request, error);
        }
      },
    },
  },
});
