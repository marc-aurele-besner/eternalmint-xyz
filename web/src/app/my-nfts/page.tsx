import type { Metadata } from "next";
import { Collection } from "@/components/Collection";
import { PageShell } from "@/components/PageShell";
import { SITE_URL } from "@/config/app";

// Wallet-bound page: no public content to index and the address query varies
// per visitor, so we explicitly opt out of search-engine indexing.
export const metadata: Metadata = {
  title: "My NFTs",
  description:
    "The NFTs your wallet made or holds on Eternal Mint: check balances and transfer tokens.",
  alternates: {
    canonical: `${SITE_URL}/my-nfts`,
  },
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function MyNftsPage() {
  return (
    <PageShell title="Your collection">
      <Collection />
    </PageShell>
  );
}