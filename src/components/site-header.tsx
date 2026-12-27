import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Brand } from "./brand";
import { LOCALE_NAMES, UI, type Locale } from "@/lib/i18n";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function SiteHeader({ locale }: { locale: Locale }) {
  const t = UI[locale];
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const links = [
    { to: "/$locale" as const, label: t.navDownload },
    { to: "/$locale/descargar-audio" as const, label: t.navAudio },
    { to: "/$locale/historias" as const, label: t.navStories },
    { to: "/$locale/perfil" as const, label: t.navProfile },
    { to: "/$locale/blog" as const, label: t.navBlog },
  ];
  return (
    <header className="site-header">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Brand locale={locale} />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
          {links.map((link) => <Link key={link.to} to={link.to} params={{ locale }} className="nav-link" activeProps={{ className: "nav-link nav-link-active" }}>{link.label}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor={`language-${locale}`}>{t.language}</label>
          <Select value={locale} onValueChange={(value) => { if (value !== locale) void navigate({ to: "/$locale", params: { locale: value } }); }}>
            <SelectTrigger id={`language-${locale}`} className="language-trigger" aria-label={t.language}><SelectValue /></SelectTrigger>
            <SelectContent className="glass-select">
              {Object.entries(LOCALE_NAMES).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
            </SelectContent>
          </Select>
          <button type="button" className="icon-button md:hidden" aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && <nav className="mx-5 mb-4 grid gap-1 rounded-3xl border border-border bg-card p-3 md:hidden" aria-label="Menú móvil">
        {links.map((link) => <Link key={link.to} to={link.to} params={{ locale }} onClick={() => setOpen(false)} className="nav-link">{link.label}</Link>)}
      </nav>}
    </header>
  );
}
