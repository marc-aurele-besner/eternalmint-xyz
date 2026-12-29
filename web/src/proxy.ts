import { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_LOCALE,
  isLocale,
  Locale,
  LOCALE_COOKIE,
  localePath,
  stripLocale,
} from "./i18n/config";

/** First language the browser asks for that the site speaks. */
const fromBrowser = (header: string | null): Locale =>
  (header ?? "")
    .split(",")
    .map((entry) => {
      const [tag, ...params] = entry.trim().split(";");
      const q = params.find((param) => param.trim().startsWith("q="));
      return {
        language: tag.split("-")[0].toLowerCase(),
        weight: q ? Number(q.split("=")[1]) : 1,
      };
    })
    .sort((a, b) => b.weight - a.weight)
    .map(({ language }) => language)
    .find(isLocale) ?? DEFAULT_LOCALE;

/**
 * Every page is built once per language under `/en`, `/fr` and `/es`. English
 * is served without its prefix, so addresses from before the translations keep
 * working. A visitor who has not chosen gets the language of their browser.
 */
export const proxy = (request: NextRequest) => {
  const url = request.nextUrl.clone();
  const first = url.pathname.split("/")[1];

  if (first === DEFAULT_LOCALE) {
    url.pathname = stripLocale(url.pathname);
    return NextResponse.redirect(url);
  }
  if (isLocale(first)) return NextResponse.next();

  const chosen = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(chosen)
    ? chosen
    : fromBrowser(request.headers.get("accept-language"));

  if (locale !== DEFAULT_LOCALE) {
    url.pathname = localePath(locale, url.pathname);
    return NextResponse.redirect(url);
  }
  url.pathname = `/${DEFAULT_LOCALE}${url.pathname}`;
  return NextResponse.rewrite(url);
};

export const config = {
  // Pages only: not the API, Next's own files, or anything with an extension.
  matcher: "/((?!api/|_next/|_vercel/|.*\\.).*)",
};
