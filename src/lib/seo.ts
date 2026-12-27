import { LOCALES, type Locale } from "./i18n";
import type { Faq } from "./content/types";

interface SeoInput {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  localized?: boolean;
  faqs?: Faq[];
  breadcrumbs?: Array<{ name: string; path: string }>;
}

export function buildSeo({ locale, path, title, description, localized = true, faqs, breadcrumbs }: SeoInput) {
  const suffix = path.replace(/^\/[a-z]{2}(?=\/|$)/, "");
  const localizedPath = (target: Locale) => localized ? `/${target}${suffix}` : path;
  const canonical = localizedPath(locale);
  const links: Array<Record<string, string>> = [
    { rel: "canonical", href: canonical },
    ...(localized ? LOCALES.map((target) => ({ rel: "alternate", hreflang: target, href: localizedPath(target) })) : []),
    ...(localized ? [{ rel: "alternate", hreflang: "x-default", href: localizedPath("es") }] : []),
  ];
  const scripts: Array<Record<string, string>> = [];
  const graph: Array<Record<string, unknown>> = [];
  if (path === `/${locale}`) {
    graph.push({
      "@type": "WebApplication",
      name: "TikDrop",
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any",
      url: canonical,
      description,
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    });
    if (faqs) graph.push({ "@type": "FAQPage", mainEntity: faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })) });
  }
  if (breadcrumbs) {
    graph.push({ "@type": "BreadcrumbList", itemListElement: breadcrumbs.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: item.path })) });
  }
  if (graph.length > 0) scripts.push({ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }) });
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonical },
      { property: "og:site_name", content: "TikDrop" },
      { property: "og:image", content: "/og-image.svg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/og-image.svg" },
    ],
    links,
    scripts,
  };
}
