import { PROVIDER_ORDER, resolveWithProvider } from "./providers.server";
import { supabaseStore, type TikdropStore } from "./store.server";

const DEFAULT_HEALTHCHECK_URL = "https://www.tiktok.com/@tiktok/video/7106594312292453675";

async function sendProviderAlert(message: string): Promise<void> {
  const apiKey = process.env["RESEND_API_KEY"];
  const to = process.env["ALERT_EMAIL"];
  const from = process.env["RESEND_FROM_EMAIL"];
  if (!apiKey || !to || !from) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(12000),
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject: "TikDrop: proveedores no disponibles", text: message }),
  });
}

export async function runProviderHealthcheck(
  store: TikdropStore = supabaseStore,
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: boolean; allDown: boolean; streak: number }> {
  const url = process.env["HEALTHCHECK_TIKTOK_URL"] ?? DEFAULT_HEALTHCHECK_URL;
  let successes = 0;
  for (const provider of PROVIDER_ORDER) {
    const started = performance.now();
    try {
      await resolveWithProvider(provider, url, "video", fetchImpl);
      successes += 1;
      await store.logHealth({ provider, ok: true, latency_ms: Math.round(performance.now() - started) });
    } catch {
      await store.logHealth({ provider, ok: false, latency_ms: Math.round(performance.now() - started) });
    }
  }
  const allDown = successes === 0;
  const previous = Number(await store.getSetting("providers_down_streak")) || 0;
  const streak = allDown ? previous + 1 : 0;
  await store.setSetting("providers_down_streak", String(streak));
  await store.setSetting("providers_down", streak >= 2 ? "1" : "0");
  if (allDown && streak >= 2) {
    await sendProviderAlert(`Los tres proveedores fallaron en ${streak} comprobaciones consecutivas.`).catch((error) => console.error("No se pudo enviar la alerta", error));
  }
  return { ok: !allDown, allDown, streak };
}

async function digest(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

function equalBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) difference |= (a[index] ?? 0) ^ (b[index] ?? 0);
  return difference === 0;
}

export async function isCronAuthorized(request: Request): Promise<boolean> {
  const secret = process.env["LOVABLE_CRON_SECRET"];
  const token = request.headers.get("authorization")?.match(/^Bearer ([^\s,]+)$/)?.[1];
  if (!secret || !token) return false;
  return equalBytes(await digest(token), await digest(secret));
}
