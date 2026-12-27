import { createFileRoute } from "@tanstack/react-router";
import { corsHeaders, errorResponse, optionsResponse } from "@/lib/tiktok/http";
import { tikdropService } from "@/lib/tiktok/service.server";

export const Route = createFileRoute("/api/download")({
  server: {
    handlers: {
      OPTIONS: async ({ request }) => optionsResponse(request),
      GET: async ({ request }) => {
        try {
          const params = new URL(request.url).searchParams;
          const response = await tikdropService.download(
            params.get("id") ?? "",
            params.get("kind"),
            params.get("index") ?? 0,
          );
          const headers = new Headers(response.headers);
          new Headers(corsHeaders(request)).forEach((value, key) => headers.set(key, value));
          return new Response(response.body, { status: response.status, headers });
        } catch (error) {
          return errorResponse(request, error);
        }
      },
    },
  },
});
