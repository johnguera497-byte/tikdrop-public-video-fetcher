import type { Locale } from "@/lib/i18n";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { pt } from "./pt";
import type { LocaleContent } from "./types";

export const CONTENT: Record<Locale, LocaleContent> = { es, en, pt, fr };
export type { LocaleContent } from "./types";
