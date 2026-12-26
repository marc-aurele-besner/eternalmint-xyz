import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/art/", "/create", "/browse", "/how-it-works", "/nft/"],
        disallow: ["/api/", "/my-nfts"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}