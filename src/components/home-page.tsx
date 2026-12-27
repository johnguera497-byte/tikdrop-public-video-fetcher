import { ArrowDown, ShieldCheck } from "lucide-react";
import { CONTENT } from "@/lib/content";
import { UI, type Locale } from "@/lib/i18n";
import { PageShell } from "./page-shell";
import { Downloader } from "./downloader";
import { AdSlot } from "./ad-slot";

export function HomePage({ locale }: { locale: Locale }) {
  const content = CONTENT[locale];
  const t = UI[locale];
  return <PageShell locale={locale}>
    <section className="hero-section">
      <div className="hero-orb" aria-hidden="true" />
      <div className="hero-grid">
        <div>
          <span className="eyebrow">{t.eyebrow}</span>
          <h1 className="hero-title">{content.heroTitle.split(".")[0]}.<br /><em>{content.heroTitle.split(".").slice(1).join(".").trim() || "TikDrop"}</em></h1>
          <p className="hero-lead">{content.heroLead}</p>
          <div className="mt-7 flex flex-wrap items-center gap-4 text-sm text-muted-foreground"><span className="inline-flex items-center gap-2"><ShieldCheck size={17} className="text-cyan" />{t.publicOnly}</span><ArrowDown size={18} className="text-cyan" aria-hidden="true" /></div>
        </div>
        <Downloader locale={locale} />
      </div>
    </section>
    <div className="mx-auto max-w-6xl px-5 sm:px-8"><AdSlot locale={locale} position="top" /></div>
    <section className="content-section" aria-label={t.download}>
      <div className="content-grid">{content.sections.map((section) => <article className="content-card" key={section.title}><h2>{section.title}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</article>)}</div>
    </section>
    <section className="content-section" aria-labelledby="faq-title">
      <div className="max-w-4xl"><span className="eyebrow">FAQ</span><h2 id="faq-title" className="section-heading mt-5 text-3xl">{locale === "es" ? "Preguntas antes de descargar" : locale === "en" ? "Questions before downloading" : locale === "pt" ? "Perguntas antes de baixar" : "Questions avant de télécharger"}</h2><div className="mt-5">{content.faqs.map((faq) => <details className="faq-item" key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</div></div>
    </section>
    <div className="mx-auto max-w-6xl px-5 sm:px-8"><AdSlot locale={locale} position="bottom" /></div>
  </PageShell>;
}
