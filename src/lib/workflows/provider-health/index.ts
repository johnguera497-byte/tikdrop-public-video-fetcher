import { createWorkflow } from "@lovable.dev/workflows-sdk";
import { z } from "zod";
import { runProviderHealthcheck } from "@/lib/tiktok/healthcheck.server";

export const providerHealth = createWorkflow({
  id: "provider-health",
  version: "v1",
  description: "Comprueba los proveedores públicos y actualiza el estado operativo de TikDrop.",
  input: z.object({}),
  output: z.object({ ok: z.boolean(), allDown: z.boolean(), streak: z.number() }),
}).handler(async (ctx) => {
  return ctx.step("check-providers", () => runProviderHealthcheck(), {
    timeout: 120000,
    meta: {
      title: "Comprobar proveedores",
      description: `Prueba los tres proveedores con un video público fijo.
- Registra el resultado y la latencia de cada proveedor.
- Marca una caída general después de dos ciclos consecutivos sin respuestas.
- Envía una alerta solo si el correo y la clave opcionales están configurados.`,
    },
  });
});
