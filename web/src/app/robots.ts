import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/app";
import { Routes } from "@/constants/routes";
import { LOCALES, localePath } from "@/i18n/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/art/"],
        disallow: [
          "/api/",
          ...LOCALES.map((locale) => localePath(locale, Routes.MY_NFTS)),
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
