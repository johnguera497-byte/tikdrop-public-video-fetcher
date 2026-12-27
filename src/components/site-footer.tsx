import { Link } from "@tanstack/react-router";
import { UI, type Locale } from "@/lib/i18n";

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = UI[locale];
  return (
    <footer className="mx-auto mt-20 max-w-6xl px-5 pb-10 sm:px-8">
      <div className="footer-panel">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-lg font-semibold text-foreground">TikDrop</p>
          <p className="text-sm text-muted-foreground">{t.footerNote}</p>
        </div>
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm text-muted-foreground">
          <Link className="footer-link" to="/privacidad">{t.privacy}</Link>
          <Link className="footer-link" to="/terminos">{t.terms}</Link>
          <Link className="footer-link" to="/dmca">{t.dmca}</Link>
          <Link className="footer-link" to="/contacto">{t.contact}</Link>
        </div>
        <p className="mt-6 max-w-3xl text-xs leading-relaxed text-muted-foreground">{t.noAffiliation} {t.rights}</p>
      </div>
    </footer>
  );
}
