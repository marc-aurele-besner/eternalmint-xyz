import "server-only";
import { notFound } from "next/navigation";
import { isLocale, Locale } from "./config";
import { createI18n } from "./createI18n";
import { en, Messages } from "./en";
import { es } from "./es";
import { fr } from "./fr";

const MESSAGES: Record<Locale, Messages> = { en, fr, es };

export type LocaleParams = { params: Promise<{ locale: string }> };

export const getI18n = (locale: Locale) => {
  const messages = MESSAGES[locale];
  return createI18n(locale, messages, messages.ui);
};

export type I18n = ReturnType<typeof getI18n>;

/** Texts for the language in a page's address. */
export const i18nFrom = async (params: LocaleParams["params"]): Promise<I18n> => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return getI18n(locale);
};
