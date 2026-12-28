"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";
import {
  Locale,
  LOCALE_COOKIE,
  LOCALE_NAMES,
  localePath,
  LOCALES,
  stripLocale,
} from "@/i18n/config";
import { useI18n } from "@/i18n/I18nProvider";
import { applyTheme, setTheme, Theme, THEMES, useTheme } from "@/lib/theme";
import { Icon } from "./Icon";

const YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

/** Changing language redraws the page, so this remembers what had the focus. */
let focusedId: string | null = null;

/** Keeps the theme in step with the device. Rendered once, by the layout. */
export const ThemeSync: React.FC = () => {
  const theme = useTheme();

  // Changing language rebuilds `<html>`, which drops the attribute.
  useLayoutEffect(applyTheme, []);

  useEffect(() => {
    if (theme !== "system") return;
    const device = matchMedia("(prefers-color-scheme: dark)");
    device.addEventListener("change", applyTheme);
    return () => device.removeEventListener("change", applyTheme);
  }, [theme]);

  useEffect(() => {
    if (!focusedId) return;
    document.getElementById(focusedId)?.focus({ preventScroll: true });
    focusedId = null;
  }, []);

  return null;
};

const useSetLocale = () => {
  const path = stripLocale(usePathname());
  const router = useRouter();
  return (locale: Locale) => {
    document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${YEAR_IN_SECONDS}; samesite=lax`;
    focusedId = document.activeElement?.id || null;
    router.replace(
      localePath(locale, path) + window.location.search + window.location.hash,
      { scroll: false },
    );
  };
};

interface PickerProps {
  id: string;
  label: string;
  value: string;
  options: { value: string; text: string }[];
  onChange: (value: string) => void;
  children: React.ReactNode;
}

/** A 44px button face over a native select, which brings its own menu. */
const Picker: React.FC<PickerProps> = ({
  id,
  label,
  value,
  options,
  onChange,
  children,
}) => (
  <span className="relative grid size-11 place-items-center rounded-card font-[650] text-[15px] outline-primary hover:bg-surface has-focus-visible:outline-3 has-focus-visible:-outline-offset-1">
    <span aria-hidden="true">{children}</span>
    <select
      id={id}
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="absolute inset-0 size-full bg-background text-base text-foreground opacity-0"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.text}
        </option>
      ))}
    </select>
  </span>
);

const localeOptions = LOCALES.map((locale) => ({
  value: locale,
  text: LOCALE_NAMES[locale],
}));

/** Language and theme, for the header. */
export const PreferencePickers: React.FC = () => {
  const { locale, t } = useI18n();
  const setLocale = useSetLocale();
  const theme = useTheme();
  return (
    <div className="flex">
      <Picker
        id="language-menu"
        label={t.prefs.language}
        value={locale}
        options={localeOptions}
        onChange={(value) => setLocale(value as Locale)}
      >
        {locale.toUpperCase()}
      </Picker>
      <Picker
        id="theme-menu"
        label={t.prefs.theme}
        value={theme}
        options={THEMES.map((value) => ({ value, text: t.prefs[value] }))}
        onChange={(value) => setTheme(value as Theme)}
      >
        <Icon name={theme} className="size-[21px]" />
      </Picker>
    </div>
  );
};

interface SegmentsProps {
  id: string;
  label: string;
  value: string;
  options: { value: string; text: string; lang?: string }[];
  onChange: (value: string) => void;
  className?: string;
}

/** A row of buttons of which one is on. */
export const Segments: React.FC<SegmentsProps> = ({
  id,
  label,
  value,
  options,
  onChange,
  className = "border-border",
}) => (
  <div
    role="group"
    aria-label={label}
    className={`flex overflow-clip rounded-card border ${className}`}
  >
    {options.map((option) => (
      <button
        key={option.value}
        id={`${id}-${option.value}`}
        type="button"
        lang={option.lang}
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
        className="min-h-[46px] flex-1 px-3.5 text-[15px] leading-none font-semibold focus-visible:-outline-offset-3 aria-pressed:bg-foreground aria-pressed:text-background"
      >
        {option.text}
      </button>
    ))}
  </div>
);

/** Language and theme with every option in view, for the footer. */
export const PreferenceSegments: React.FC = () => {
  const { locale, t } = useI18n();
  const setLocale = useSetLocale();
  const theme = useTheme();
  return (
    <>
      <Segments
        id="language"
        label={t.prefs.language}
        value={locale}
        options={localeOptions.map((option) => ({
          ...option,
          lang: option.value,
        }))}
        onChange={(value) => setLocale(value as Locale)}
        className="border-border max-md:w-full"
      />
      <Segments
        id="theme"
        label={t.prefs.theme}
        value={theme}
        options={THEMES.map((value) => ({ value, text: t.prefs[value] }))}
        onChange={(value) => setTheme(value as Theme)}
        className="border-border max-md:w-full"
      />
    </>
  );
};
