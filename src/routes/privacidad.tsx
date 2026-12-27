import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { buildSeo } from "@/lib/seo";

export const Route = createFileRoute("/privacidad")({
  head: () => buildSeo({ locale: "es", path: "/privacidad", title: "TikDrop — privacidad", description: "Información de TikDrop sobre privacidad, uso anónimo y contenido público autorizado.", localized: false, breadcrumbs: [{ name: "TikDrop", path: "/es" }, { name: "privacidad", path: "/privacidad" }] }),
  component: () => <LegalPage kind="privacidad" />,
});
