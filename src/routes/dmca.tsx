import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { buildSeo } from "@/lib/seo";

export const Route = createFileRoute("/dmca")({
  head: () => buildSeo({ locale: "es", path: "/dmca", title: "TikDrop — dmca", description: "Información de TikDrop sobre dmca, uso anónimo y contenido público autorizado.", localized: false, breadcrumbs: [{ name: "TikDrop", path: "/es" }, { name: "dmca", path: "/dmca" }] }),
  component: () => <LegalPage kind="dmca" />,
});
