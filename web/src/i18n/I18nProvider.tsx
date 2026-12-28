"use client";

import { createContext, useContext, useMemo } from "react";
import type { Locale } from "./config";
import { createI18n } from "./createI18n";
import type { UiMessages } from "./en";

const I18nContext = createContext<ReturnType<
  typeof createI18n<UiMessages>
> | null>(null);

/** Gives client components one language only, not all three. */
export const I18nProvider: React.FC<{
  locale: Locale;
  messages: UiMessages;
  children: React.ReactNode;
}> = ({ locale, messages, children }) => {
  const value = useMemo(
    () => createI18n(locale, messages, messages),
    [locale, messages],
  );
  return <I18nContext value={value}>{children}</I18nContext>;
};

export const useI18n = () => {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n needs an I18nProvider above it");
  return value;
};
