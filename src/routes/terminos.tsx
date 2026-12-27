import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { buildSeo } from "@/lib/seo";

export const Route = createFileRoute("/terminos")({
  head: () => buildSeo({ locale: "es", path: "/terminos", title: "TikDrop — terminos", description: "Información de TikDrop sobre terminos, uso anónimo y contenido público autorizado.", localized: false, breadcrumbs: [{ name: "TikDrop", path: "/es" }, { name: "terminos", path: "/terminos" }] }),
  component: () => <LegalPage kind="terminos" />,
});
