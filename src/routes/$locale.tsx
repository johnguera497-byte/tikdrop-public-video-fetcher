import { createFileRoute, notFound } from "@tanstack/react-router";
import { HomePage } from "@/components/home-page";
import { CONTENT } from "@/lib/content";
import { isLocale } from "@/lib/i18n";
import { buildSeo } from "@/lib/seo";

export const Route = createFileRoute("/$locale")({
  beforeLoad: ({ params }) => { if (!isLocale(params.locale)) throw notFound(); },
  head: ({ params }) => {
    const locale = isLocale(params.locale) ? params.locale : "es";
    const content = CONTENT[locale];
    return buildSeo({ locale, path: `/${locale}`, title: content.homeTitle, description: content.homeDescription, faqs: content.faqs, breadcrumbs: [{ name: "TikDrop", path: `/${locale}` }] });
  },
  component: HomeRoute,
});

function HomeRoute() {
  const { locale: value } = Route.useParams();
  return <HomePage locale={isLocale(value) ? value : "es"} />;
}
