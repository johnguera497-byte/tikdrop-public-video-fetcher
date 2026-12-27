import { Link } from "@tanstack/react-router";
import type { Locale } from "@/lib/i18n";

export function Brand({ locale }: { locale: Locale }) {
  return (
    <Link to="/$locale" params={{ locale }} className="group inline-flex items-center gap-3 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan" aria-label="TikDrop">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" fill="none">
          <path d="M20 5C20 5 9 17.2 9 24.1C9 30.2 13.9 35 20 35C26.1 35 31 30.2 31 24.1C31 17.2 20 5 20 5Z" fill="currentColor" />
          <path d="M15.5 24.5C15.5 21.5 18 19 21 19" stroke="var(--background)" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </span>
      <span className="font-display text-xl font-bold tracking-tight text-foreground">Tik<span className="text-cyan">Drop</span></span>
    </Link>
  );
}
