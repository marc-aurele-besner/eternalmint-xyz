import type { Metadata } from "next";
import Link from "next/link";
import { Gallery } from "@/components/Gallery";
import { Notice } from "@/components/Notice";
import { PageShell } from "@/components/PageShell";
import { Unavailable } from "@/components/Unavailable";
import { SITE_URL } from "@/config/app";
import { Routes } from "@/constants/routes";
import { listTokens } from "@/lib/tokens";
import { NFT } from "@/types";

export const metadata: Metadata = {
  title: "Browse NFTs",
  description:
    "Discover the latest NFTs minted on Eternal Mint. Browse permanent, decentralized art stored on the Autonomys network.",
  keywords: [
    "browse NFTs",
    "discover NFTs",
    "Eternal Mint gallery",
    "Autonomys NFT gallery",
    "decentralized art",
  ],
  alternates: {
    canonical: `${SITE_URL}/browse`,
  },
  openGraph: {
    title: "Browse NFTs | Eternal Mint",
    description:
      "Discover the latest NFTs minted on Eternal Mint — permanently stored on the Autonomys network.",
    url: `${SITE_URL}/browse`,
  },
};

// Refresh the gallery every 5 minutes so newly minted NFTs surface without a
// redeploy.
export const revalidate = 300;

export default async function BrowsePage() {
  let nfts: NFT[] | null = null;
  try {
    nfts = await listTokens();
  } catch (error) {
    console.error("Failed to load the gallery", error);
  }

  return (
    <PageShell title="Gallery">
      {!nfts ? (
        <Unavailable title="The gallery did not load" />
      ) : nfts.length ? (
        <Gallery nfts={nfts} />
      ) : (
        <Notice
          title="The walls are bare"
          actions={
            <Link href={Routes.CREATE} className="btn btn-mint">
              Add the first work
            </Link>
          }
        >
          Nothing has been minted yet. The first work goes up here.
        </Notice>
      )}
    </PageShell>
  );
}
