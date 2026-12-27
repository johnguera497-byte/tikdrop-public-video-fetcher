import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { buildSeo } from "@/lib/seo";

export const Route = createFileRoute("/contacto")({
  head: () => buildSeo({ locale: "es", path: "/contacto", title: "TikDrop — contacto", description: "Información de TikDrop sobre contacto, uso anónimo y contenido público autorizado.", localized: false, breadcrumbs: [{ name: "TikDrop", path: "/es" }, { name: "contacto", path: "/contacto" }] }),
  component: () => <LegalPage kind="contacto" />,
});
