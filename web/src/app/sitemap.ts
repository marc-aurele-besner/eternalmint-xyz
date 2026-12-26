import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/app";
import { listTokenRecords } from "@/lib/tokens";

// Re-generate at most once per hour so new mints get listed without a redeploy.
export const revalidate = 3600;

// Public routes listed for crawlers. Wallet-only routes (`/my-nfts`) are
// excluded — they're blocked by `robots.ts` and don't make sense to submit.
const PUBLIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "daily", priority: 1 },
  { path: "/create", changeFrequency: "weekly", priority: 0.9 },
  { path: "/browse", changeFrequency: "hourly", priority: 0.9 },
  { path: "/how-it-works", changeFrequency: "monthly", priority: 0.7 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = PUBLIC_ROUTES.map(
    ({ path, changeFrequency, priority }) => ({
      url: `${SITE_URL}${path}`,
      lastModified: now,
      changeFrequency,
      priority,
    }),
  );

  // NFT detail pages: long-tail SEO surface for individual tokens.
  let nftEntries: MetadataRoute.Sitemap = [];
  try {
    nftEntries = (await listTokenRecords()).map((token) => ({
      url: `${SITE_URL}/nft/${token.tokenId}`,
      lastModified: token.blockTimestamp
        ? new Date(token.blockTimestamp * 1000)
        : undefined,
      changeFrequency: "weekly",
      priority: 0.6,
    }));
  } catch (error) {
    // Fall back to the static routes. Search engines won't penalise us for
    // missing recent mints.
    console.error("Failed to list tokens for the sitemap", error);
  }

  return [...staticEntries, ...nftEntries];
}
