import { UI, type Locale } from "@/lib/i18n";

export function AdSlot({ locale, position }: { locale: Locale; position: "top" | "bottom" }) {
  // AdSense preparation only: no script or ad request is loaded until a publisher ID and consent are configured.
  return <aside className="ad-slot" data-ad-position={position} aria-label={UI[locale].adLabel}><span>{UI[locale].adLabel}</span></aside>;
}
