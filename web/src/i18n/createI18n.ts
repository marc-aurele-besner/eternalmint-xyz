import { Locale, localePath } from "./config";
import type { UiMessages } from "./en";

const NUMBER_TAGS: Record<Locale, string> = { en: "en-US", fr: "fr-FR", es: "es-ES" };
const DATE_TAGS: Record<Locale, string> = { en: "en-GB", fr: "fr-FR", es: "es-ES" };

type Values = Record<string, string | number>;

/** Puts values where the text has `{name}`. */
export const fill = (text: string, values: Values): string =>
  text.replace(/\{(\w+)\}/g, (all, name: string) => String(values[name] ?? all));

/** Texts of one language with the helpers that depend on it. */
export const createI18n = <T>(locale: Locale, t: T, ui: UiMessages) => {
  const number = (value: number) => value.toLocaleString(NUMBER_TAGS[locale]);
  const plural = (forms: { one: string; other: string }, n: number) =>
    fill(
      new Intl.PluralRules(locale).select(n) === "one" ? forms.one : forms.other,
      { n: number(n) },
    );

  return {
    locale,
    t,
    number,
    path: (path: string) => localePath(locale, path),
    copies: (n: number) => plural(ui.copies, n),
    count: (n: number) => plural(ui.count, n),
    /** Unix seconds as `10 Oct 2025`, in UTC so every render agrees. */
    date: (timestamp: number) =>
      new Date(timestamp * 1000).toLocaleDateString(DATE_TAGS[locale], {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }),
  };
};
