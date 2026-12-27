import { createFileRoute, notFound } from "@tanstack/react-router";
import { ProfilePage } from "@/components/tool-page";
import { CONTENT } from "@/lib/content";
import { isLocale } from "@/lib/i18n";
import { buildSeo } from "@/lib/seo";

export const Route = createFileRoute("/$locale/perfil")({
  beforeLoad: ({ params }) => { if (!isLocale(params.locale)) throw notFound(); },
  head: ({ params }) => {
    const locale = isLocale(params.locale) ? params.locale : "es";
    const content = CONTENT[locale].profile;
    return buildSeo({ locale, path: `/${locale}/perfil`, title: content.title, description: content.description, breadcrumbs: [{ name: "TikDrop", path: `/${locale}` }, { name: content.title, path: `/${locale}/perfil` }] });
  },
  component: ProfileRoute,
});
function ProfileRoute() { const { locale: value } = Route.useParams(); return <ProfilePage locale={isLocale(value) ? value : "es"} />; }
