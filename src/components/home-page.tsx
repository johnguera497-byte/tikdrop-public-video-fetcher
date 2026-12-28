import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { CONTENT } from "@/lib/content";
import { DOWNLOAD_UI, UI, type Locale } from "@/lib/i18n";
import { PageShell } from "./page-shell";
import { Downloader } from "./downloader";
import { AdSlot } from "./ad-slot";

export function HomePage({ locale }: { locale: Locale }) {
  const content = CONTENT[locale];
  const t = UI[locale];
  return <PageShell locale={locale}>
    <section className="hero-section">
      <div className="hero-topline"><span>TikDrop / {t.video}</span><ArrowUpRight size={16} aria-hidden="true" /></div>
      <div className="hero-grid">
        <div>
          <span className="eyebrow">{t.eyebrow}</span>
          <h1 className="hero-title">{content.heroTitle.split(".")[0]}.<br /><em>{content.heroTitle.split(".").slice(1).join(".").trim() || "TikDrop"}</em></h1>
          <p className="hero-lead">{content.heroLead}</p>
          <div className="hero-steps">{DOWNLOAD_UI[locale].steps.map((step, index) => <span key={step}><b>0{index + 1}</b>{step}</span>)}</div>
        </div>
        <Downloader locale={locale} />
      </div>
      <div className="hero-bottomline"><span className="inline-flex items-center gap-2"><ShieldCheck size={14} />{t.publicOnly}</span><span>TikDrop</span></div>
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
