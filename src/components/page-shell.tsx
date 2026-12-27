import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { CookieBanner } from "./cookie-banner";

export function PageShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <div className="app-background min-h-screen"><SiteHeader locale={locale} /><main>{children}</main><SiteFooter locale={locale} /><CookieBanner locale={locale} /></div>;
}
