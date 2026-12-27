import { useEffect, useState } from "react";
import { UI, type Locale } from "@/lib/i18n";

export function CookieBanner({ locale }: { locale: Locale }) {
  const [visible, setVisible] = useState(false);
  const t = UI[locale];
  useEffect(() => {
    setVisible(window.localStorage.getItem("tikdrop-cookie-consent") === null);
  }, []);
  const choose = (value: "accepted" | "rejected") => {
    window.localStorage.setItem("tikdrop-cookie-consent", value);
    setVisible(false);
  };
  if (!visible) return null;
  return (
    <aside className="cookie-banner" role="region" aria-label="Cookies">
      <p className="max-w-2xl text-sm leading-relaxed text-foreground">{t.cookieText}</p>
      <div className="flex shrink-0 gap-2">
        <button type="button" className="button-secondary min-h-12" onClick={() => choose("rejected")}>{t.reject}</button>
        <button type="button" className="button-primary min-h-12" onClick={() => choose("accepted")}>{t.accept}</button>
      </div>
    </aside>
  );
}
