import type { Metadata } from "next";
import { SITE_URL } from "@/config/app";
import { DEFAULT_LOCALE, Locale, LOCALES, localePath } from "./config";

const OPEN_GRAPH_LOCALES: Record<Locale, string> = {
  en: "en_US",
  fr: "fr_FR",
  es: "es_ES",
};

/** The same page in every language, as search engines want it listed. */
export const languageUrls = (path: string): Record<string, string> => ({
  ...Object.fromEntries(
    LOCALES.map((locale) => [locale, `${SITE_URL}${localePath(locale, path)}`]),
  ),
  "x-default": `${SITE_URL}${localePath(DEFAULT_LOCALE, path)}`,
});

interface PageMetadata {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  /** Use the title as it is, without the site's name after it. */
  absolute?: boolean;
  image?: { url: string; alt: string };
}

/** Title, address, languages and share card of one page. */
export const pageMetadata = ({
  locale,
  path,
  title,
  description,
  absolute = false,
  image = { url: "/share.png", alt: "Eternal Mint" },
}: PageMetadata): Metadata => {
  const url = `${SITE_URL}${localePath(locale, path)}`;
  const shareTitle = absolute ? title : `${title} | Eternal Mint`;
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages: languageUrls(path) },
    openGraph: {
      title: shareTitle,
      description,
      url,
      siteName: "Eternal Mint",
      locale: OPEN_GRAPH_LOCALES[locale],
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: [image.url],
      site: "@eternalmint_xyz",
      creator: "@marcaureleb",
    },
  };
};
