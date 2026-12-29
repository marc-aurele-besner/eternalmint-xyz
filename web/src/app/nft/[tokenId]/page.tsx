import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ExternalLink, Fact, Facts } from "@/components/Facts";
import { OwnerActions } from "@/components/OwnerActions";
import { PageShell } from "@/components/PageShell";
import { TokenArt } from "@/components/TokenArt";
import { Unavailable } from "@/components/Unavailable";
import { getGatewayUrl, getTransactionUrl, SITE_URL } from "@/config/app";
import { nftRoute, Routes } from "@/constants/routes";
import { artUrl } from "@/lib/cid";
import { getToken, listTokenRecords, toNft } from "@/lib/tokens";
import { NFT } from "@/types";
import {
  formatDate,
  formatNumber,
  truncate,
  truncateAddress,
  truncateCid,
} from "@/utils/format";

interface PageParams {
  params: Promise<{ tokenId: string }>;
}

// Shared by `generateMetadata` and the page within one render.
const loadToken = cache(getToken);

/**
 * Per-NFT metadata. A token that is missing or cannot be read gets `noindex`
 * so search engines don't index broken detail pages.
 */
export const generateMetadata = async ({
  params,
}: PageParams): Promise<Metadata> => {
  const { tokenId } = await params;
  const nft = await loadToken(tokenId).catch(() => null);
  if (!nft) {
    return {
      title: `NFT #${truncate(tokenId, 6, 4)}`,
      robots: { index: false, follow: false },
    };
  }

  const title = `${nft.name} | Eternal Mint`;
  const description =
    nft.description ||
    `${nft.name}: a permanent decentralized NFT minted on Eternal Mint.`;
  const canonical = `${SITE_URL}/nft/${tokenId}`;
  const image = nft.imageCid ? artUrl(nft.imageCid, 1080) : "/share.png";

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
      images: [{ url: image, alt: nft.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
};

/**
 * Pre-render the most recent 50 NFTs at build time. Anything older or minted
 * after deploy is rendered on demand and cached via `revalidate`.
 */
export const generateStaticParams = async () => {
  try {
    return (await listTokenRecords(50)).map(({ tokenId }) => ({ tokenId }));
  } catch {
    return [];
  }
};

export const revalidate = 300;

const factsOf = (nft: NFT): Fact[] => {
  const facts: Fact[] = [
    {
      label: "Token ID",
      value: <span className="font-mono text-sm">{truncate(nft.tokenId, 8, 6)}</span>,
      copy: nft.tokenId,
    },
    {
      label: "Minted by",
      value: <span className="font-mono text-sm">{truncateAddress(nft.creator)}</span>,
      copy: nft.creator,
    },
    { label: "Copies", value: formatNumber(nft.supply) },
  ];
  if (nft.blockTimestamp) {
    facts.push({ label: "Minted", value: formatDate(nft.blockTimestamp) });
  }
  if (nft.blockNumber) {
    facts.push({ label: "Block", value: formatNumber(nft.blockNumber) });
  }
  if (nft.transactionHash) {
    facts.push({
      label: "Transaction",
      value: (
        <ExternalLink href={getTransactionUrl(nft.transactionHash)}>
          {truncate(nft.transactionHash, 8, 6)}
        </ExternalLink>
      ),
    });
  }
  if (nft.imageCid) {
    facts.push({
      label: "Image",
      value: (
        <ExternalLink href={getGatewayUrl(nft.imageCid)}>
          {truncateCid(nft.imageCid)}
        </ExternalLink>
      ),
    });
  }
  facts.push({
    label: "Metadata",
    value: (
      <ExternalLink href={getGatewayUrl(nft.cid)}>
        {truncateCid(nft.cid)}
      </ExternalLink>
    ),
  });
  return facts;
};

const Door: React.FC<{ nft: NFT; back?: boolean }> = ({ nft, back = false }) => (
  <Link
    href={nftRoute(nft.tokenId)}
    className="on-wall flex min-h-30 items-center justify-center gap-3 p-4 text-center font-display text-[clamp(16px,2vw,26px)] leading-tight font-bold -outline-offset-8 hover:underline"
    style={{ backgroundColor: nft.art.wall }}
  >
    {back && <span aria-hidden="true">←</span>}
    <span>
      <span className="sr-only">{back ? "Previous work: " : "Next work: "}</span>
      {nft.name}
    </span>
    {!back && <span aria-hidden="true">→</span>}
  </Link>
);

const NFTDetailPage = async ({ params }: PageParams) => {
  const { tokenId } = await params;

  let nft: NFT | null;
  try {
    nft = await loadToken(tokenId);
  } catch (error) {
    console.error("Failed to load NFT detail", { tokenId, error });
    return (
      <PageShell>
        <div className="px-[clamp(16px,5vw,80px)] py-16">
          <Unavailable as="h1" title="This work did not load" />
        </div>
      </PageShell>
    );
  }
  if (!nft) notFound();

  // The rooms next door, oldest to the left. Wraps around at both ends.
  const all = await listTokenRecords().catch(() => []);
  const at = all.findIndex((other) => other.tokenId === tokenId);
  const [older, newer] =
    at >= 0 && all.length > 2
      ? await Promise.all([
          toNft(all[(at + 1) % all.length]),
          toNft(all[(at - 1 + all.length) % all.length]),
        ])
      : [];

  const picture = nft.imageCid ? getGatewayUrl(nft.imageCid) : undefined;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: nft.name,
    description: nft.description || undefined,
    image: picture,
    url: `${SITE_URL}/nft/${tokenId}`,
    identifier: tokenId,
    creator: { "@type": "Person", identifier: nft.creator },
    dateCreated: nft.blockTimestamp
      ? new Date(nft.blockTimestamp * 1000).toISOString()
      : undefined,
    contentUrl: picture,
    mainEntityOfPage: nft.externalUrl ?? undefined,
  };

  return (
    <PageShell wall>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          // Names and descriptions come from whoever minted, so `<` is escaped
          // to keep them from closing this tag.
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <article
        aria-labelledby="nft-heading"
        className="on-wall grid min-h-[90svh] items-center gap-[6vw] px-[clamp(16px,6vw,100px)] pt-[110px] pb-18 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]"
        style={{
          backgroundColor: nft.art.wall,
          backgroundImage:
            "radial-gradient(70% 80% at 34% 30%, rgb(255 255 255 / 0.18), transparent 70%), linear-gradient(transparent 86%, rgb(0 0 0 / 0.4) 86%)",
        }}
      >
        <TokenArt nft={nft} />
        <div className="grid gap-5">
          <h1
            id="nft-heading"
            className="text-[clamp(34px,5vw,60px)] tracking-[-0.045em] wrap-anywhere"
          >
            {nft.name}
          </h1>
          {nft.description && (
            <p className="max-w-[60ch] whitespace-pre-line wrap-anywhere">
              {nft.description}
            </p>
          )}
          <OwnerActions nft={nft} />
          {nft.externalUrl && (
            <p>
              <ExternalLink
                href={nft.externalUrl}
                className="font-bold underline underline-offset-4"
              >
                Visit {new URL(nft.externalUrl).hostname.replace(/^www\./, "")}
              </ExternalLink>
            </p>
          )}
          <Facts facts={factsOf(nft)} />
        </div>
      </article>
      <nav
        aria-label="More works"
        className={`grid ${older ? "grid-cols-2 md:grid-cols-3" : ""}`}
      >
        {older && <Door nft={older} back />}
        <Link
          href={Routes.BROWSE}
          className="on-wall grid min-h-18 place-items-center bg-[#1a181d] font-display text-[clamp(16px,2vw,26px)] font-bold -outline-offset-8 hover:underline max-md:order-last max-md:col-span-full"
        >
          All works
        </Link>
        {newer && <Door nft={newer} />}
      </nav>
    </PageShell>
  );
};

export default NFTDetailPage;
