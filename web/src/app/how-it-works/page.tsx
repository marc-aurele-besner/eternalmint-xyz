import type { Metadata } from "next";
import { Art } from "@/components/Art";
import { ExternalLink, Facts } from "@/components/Facts";
import { Faq } from "@/components/Faq";
import { PageShell } from "@/components/PageShell";
import {
  APP_CONFIG,
  getContractUrl,
  REPOSITORY_URL,
  SITE_URL,
} from "@/config/app";
import { DEFAULT_WALL } from "@/lib/color";
import { listTokens } from "@/lib/tokens";
import { NFT } from "@/types";
import { truncate } from "@/utils/format";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "How Eternal Mint keeps an NFT: the picture and its details go to the Autonomys network, and the token that points at them is minted to your wallet.",
  alternates: { canonical: `${SITE_URL}/how-it-works` },
  openGraph: {
    title: "How It Works | Eternal Mint",
    description:
      "From picture to permanent NFT in three steps, plus common questions and network facts.",
    url: `${SITE_URL}/how-it-works`,
  },
};

export const revalidate = 300;

const { evmNetwork, contract, storage } = APP_CONFIG;

const STEPS = [
  {
    title: "You bring a picture",
    text: `A JPEG, PNG, GIF or WebP up to ${storage.maxImageSizeMB} MB, a name, and how many copies should exist.`,
  },
  {
    title: "The network keeps it",
    text: "The picture and its label are stored on Autonomys Auto-Drive. Their addresses are computed from their contents, so nobody can swap them.",
  },
  {
    title: "The chain says it is yours",
    text: "An ERC-1155 token carrying that address is minted to your wallet. Anyone can check it, and you can send it on.",
  },
];

export default async function HowItWorksPage() {
  let examples: NFT[] = [];
  try {
    examples = (await listTokens(8)).filter((nft) => nft.imageCid).slice(0, 3);
  } catch (error) {
    // The works only illustrate the steps, which read fine without them.
    console.error("Failed to load examples", error);
  }

  return (
    <PageShell title="Visitor guide">
      <ol className="grid gap-6">
        {STEPS.map(({ title, text }, i) => {
          const nft = examples[i];
          return (
            <li
              key={title}
              className="rise on-wall grid items-center gap-[5vw] p-[clamp(20px,4vw,64px)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]"
              style={{ backgroundColor: nft?.art.wall ?? DEFAULT_WALL }}
            >
              {nft && (
                <div className="w-full max-w-[380px] shadow-hung">
                  <Art nft={nft} sizes="(width < 48rem) 85vw, 380px" />
                </div>
              )}
              <div className="grid gap-3.5 md:col-start-2">
                <h2 className="text-[clamp(26px,3vw,40px)]">{title}</h2>
                <p className="max-w-[60ch]">{text}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="grid gap-[5vw] py-10 md:grid-cols-2">
        <section className="grid content-start gap-4">
          <h2 className="text-[clamp(26px,3vw,40px)]">Network facts</h2>
          <Facts
            facts={[
              {
                label: "Network",
                value: `${evmNetwork.name}${evmNetwork.testnet ? " (test network)" : ""}`,
              },
              { label: "Chain ID", value: String(evmNetwork.chainId) },
              { label: "Token", value: "ERC-1155" },
              {
                label: "Contract",
                value: (
                  <ExternalLink href={getContractUrl()}>
                    {truncate(contract.address, 8, 6)}
                  </ExternalLink>
                ),
                copy: contract.address,
              },
              { label: "Storage", value: "Autonomys Auto-Drive" },
              {
                label: "Source",
                value: (
                  <ExternalLink
                    href={REPOSITORY_URL}
                    className="underline underline-offset-3"
                  >
                    MIT licensed, on GitHub
                  </ExternalLink>
                ),
              },
            ]}
          />
        </section>
        <section className="grid content-start gap-4">
          <h2 className="text-[clamp(26px,3vw,40px)]">Questions</h2>
          <Faq />
        </section>
      </div>
    </PageShell>
  );
}
