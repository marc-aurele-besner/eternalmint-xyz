export const LOCALES = ["en", "fr", "es"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  fr: "Français",
  es: "Español",
};

/** Remembers a choice made with the language switch. Read by `proxy.ts`. */
export const LOCALE_COOKIE = "eternal-mint-lang";

export const isLocale = (value: unknown): value is Locale =>
  LOCALES.includes(value as Locale);

/** Address of a page in a language. English has no prefix, so old links work. */
export const localePath = (locale: Locale, path: string): string => {
  if (locale === DEFAULT_LOCALE) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
};

/**
 * The page behind an address, without its language. English pages are built
 * under `/en` and served without it, so both forms have to give one answer.
 */
export const stripLocale = (pathname: string): string => {
  const [, first, ...rest] = pathname.split("/");
  return isLocale(first) ? `/${rest.join("/")}` : pathname;
};
