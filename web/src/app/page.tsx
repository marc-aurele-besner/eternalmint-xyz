import type { Metadata } from "next";
import Link from "next/link";
import { Faq } from "@/components/Faq";
import { GalleryWalk } from "@/components/GalleryWalk";
import { PageShell } from "@/components/PageShell";
import { SITE_URL } from "@/config/app";
import { Routes } from "@/constants/routes";
import { listTokens } from "@/lib/tokens";
import { NFT } from "@/types";

export const metadata: Metadata = {
  title: "Eternal Mint — Decentralized NFT Minting on Autonomys",
  description:
    "Mint permanent, decentralized NFTs on Autonomys. Eternal Mint stores your art on the Autonomys distributed storage network — never lost, always accessible, owned forever.",
  keywords: [
    "decentralized NFT minting",
    "permanent NFT storage",
    "Autonomys NFT",
    "Eternal Mint",
    "Web3 NFT platform",
    "on-chain NFT",
    "dStorage NFT",
    "crypto art",
  ],
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  openGraph: {
    title: "Eternal Mint — Decentralized NFT Minting",
    description:
      "Mint permanent, decentralized NFTs on Autonomys. Owned forever, never lost.",
    url: `${SITE_URL}/`,
  },
};

// ISR: refresh the wall every 5 minutes so freshly minted NFTs show up in
// search results without a redeploy.
export const revalidate = 300;

/** Works on the home page's wall. The gallery has the rest. */
const WALL_SIZE = 8;

export default async function Home() {
  let nfts: NFT[] = [];
  let unavailable = false;
  try {
    nfts = await listTokens(WALL_SIZE);
  } catch (error) {
    // An outage should not blank the page, and must not pass for an empty wall.
    console.error("Failed to load the wall", error);
    unavailable = true;
  }

  return (
    <PageShell wall sticky>
      <GalleryWalk nfts={nfts} unavailable={unavailable} />
      <section
        id="before-you-mint"
        aria-labelledby="faq-heading"
        className="on-wall relative z-30 grid gap-[5vw] bg-background px-[clamp(16px,5vw,80px)] py-[clamp(64px,9vw,140px)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]"
      >
        <div className="grid grid-cols-1 content-start justify-items-start gap-6">
          <h2
            id="faq-heading"
            className="text-[clamp(34px,4vw,60px)] leading-[0.95] tracking-[-0.045em]"
          >
            Before you hang something
          </h2>
          <p>
            No central server, no takedowns, no broken links. Your work stays
            online for as long as the network runs.
          </p>
          <Link href={Routes.HOW_IT_WORKS} className="btn">
            See how it works
          </Link>
        </div>
        <Faq />
      </section>
    </PageShell>
  );
}
