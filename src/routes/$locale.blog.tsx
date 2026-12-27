import { createFileRoute, notFound } from "@tanstack/react-router";
import { BlogPage } from "@/components/tool-page";
import { CONTENT } from "@/lib/content";
import { isLocale } from "@/lib/i18n";
import { buildSeo } from "@/lib/seo";

export const Route = createFileRoute("/$locale/blog")({
  beforeLoad: ({ params }) => { if (!isLocale(params.locale)) throw notFound(); },
  head: ({ params }) => {
    const locale = isLocale(params.locale) ? params.locale : "es";
    const content = CONTENT[locale];
    return buildSeo({ locale, path: `/${locale}/blog`, title: content.blogTitle, description: content.blogDescription, breadcrumbs: [{ name: "TikDrop", path: `/${locale}` }, { name: content.blogTitle, path: `/${locale}/blog` }] });
  },
  component: BlogRoute,
});
function BlogRoute() { const { locale: value } = Route.useParams(); return <BlogPage locale={isLocale(value) ? value : "es"} />; }
