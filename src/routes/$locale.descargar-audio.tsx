import { createFileRoute, notFound } from "@tanstack/react-router";
import { ToolPage } from "@/components/tool-page";
import { CONTENT } from "@/lib/content";
import { isLocale } from "@/lib/i18n";
import { buildSeo } from "@/lib/seo";

export const Route = createFileRoute("/$locale/descargar-audio")({
  beforeLoad: ({ params }) => { if (!isLocale(params.locale)) throw notFound(); },
  head: ({ params }) => {
    const locale = isLocale(params.locale) ? params.locale : "es";
    const content = CONTENT[locale].audio;
    return buildSeo({ locale, path: `/${locale}/descargar-audio`, title: content.title, description: content.description, breadcrumbs: [{ name: "TikDrop", path: `/${locale}` }, { name: content.title, path: `/${locale}/descargar-audio` }] });
  },
  component: AudioRoute,
});
function AudioRoute() { const { locale: value } = Route.useParams(); return <ToolPage locale={isLocale(value) ? value : "es"} kind="audio" />; }
