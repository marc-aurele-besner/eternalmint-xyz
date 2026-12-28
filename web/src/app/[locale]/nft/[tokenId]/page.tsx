import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ExternalLink } from "@/components/ExternalLink";
import { Fact, Facts } from "@/components/Facts";
import { Icon } from "@/components/Icon";
import { KeptFacts } from "@/components/KeptFacts";
import { OwnerActions } from "@/components/OwnerActions";
import { TokenArt } from "@/components/TokenArt";
import { Unavailable } from "@/components/Unavailable";
import { getGatewayUrl, getTransactionUrl, SITE_URL } from "@/config/app";
import { nftRoute, Routes } from "@/constants/routes";
import { fill } from "@/i18n/createI18n";
import { pageMetadata } from "@/i18n/metadata";
import { I18n, i18nFrom } from "@/i18n/server";
import { artUrl } from "@/lib/cid";
import { getToken, listTokenRecords } from "@/lib/tokens";
import { NFT } from "@/types";
import { truncate, truncateAddress, truncateCid } from "@/utils/format";

interface PageParams {
  params: Promise<{ locale: string; tokenId: string }>;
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
  const { locale, t } = await i18nFrom(params);
  const nft = await loadToken(tokenId).catch(() => null);
  if (!nft) {
    return {
      title: `NFT #${truncate(tokenId, 6, 4)}`,
      robots: { index: false, follow: false },
    };
  }
  return pageMetadata({
    locale,
    path: nftRoute(tokenId),
    title: nft.name,
    description: nft.description || fill(t.meta.nft, { name: nft.name }),
    image: nft.imageCid
      ? { url: artUrl(nft.imageCid, 1080), alt: nft.name }
      : undefined,
  });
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

const Mono: React.FC<{ children: string }> = ({ children }) => (
  <span className="font-mono text-sm">{children}</span>
);

const factsOf = (nft: NFT, { t, number, date }: I18n): Fact[] => {
  const facts: Fact[] = [
    {
      label: t.nft.tokenId,
      value: <Mono>{truncate(nft.tokenId, 8, 6)}</Mono>,
      copy: nft.tokenId,
    },
    {
      label: t.nft.creator,
      value: <Mono>{truncateAddress(nft.creator)}</Mono>,
      copy: nft.creator,
    },
    { label: t.nft.copies, value: number(nft.supply) },
  ];
  if (nft.blockTimestamp) {
    facts.push({ label: t.nft.created, value: date(nft.blockTimestamp) });
  }
  if (nft.blockNumber) {
    facts.push({ label: t.nft.block, value: number(nft.blockNumber) });
  }
  if (nft.transactionHash) {
    facts.push({
      label: t.nft.transaction,
      value: (
        <ExternalLink href={getTransactionUrl(nft.transactionHash)}>
          <Mono>{truncate(nft.transactionHash, 8, 6)}</Mono>
        </ExternalLink>
      ),
    });
  }
  if (nft.imageCid) {
    facts.push({
      label: t.nft.image,
      value: (
        <ExternalLink href={getGatewayUrl(nft.imageCid)}>
          <Mono>{truncateCid(nft.imageCid)}</Mono>
        </ExternalLink>
      ),
    });
  }
  facts.push({
    label: t.nft.metadata,
    value: (
      <ExternalLink href={getGatewayUrl(nft.cid)}>
        <Mono>{truncateCid(nft.cid)}</Mono>
      </ExternalLink>
    ),
  });
  return facts;
};

const NFTDetailPage = async ({ params }: PageParams) => {
  const { tokenId } = await params;
  const i18n = await i18nFrom(params);
  const { t, path } = i18n;

  let nft: NFT | null;
  try {
    nft = await loadToken(tokenId);
  } catch (error) {
    console.error("Failed to load NFT detail", { tokenId, error });
    return (
      <div className="px-gutter py-10">
        <Unavailable as="h1" title={t.nft.failed} />
      </div>
    );
  }
  if (!nft) notFound();

  // Oldest to the left. Wraps around at both ends.
  const all = await listTokenRecords().catch(() => []);
  const at = all.findIndex((other) => other.tokenId === tokenId);
  const hasNeighbours = at >= 0 && all.length > 1;
  const older = all[(at + 1) % all.length];
  const newer = all[(at - 1 + all.length) % all.length];

  const picture = nft.imageCid ? getGatewayUrl(nft.imageCid) : undefined;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: nft.name,
    description: nft.description || undefined,
    image: picture,
    url: `${SITE_URL}${path(nftRoute(tokenId))}`,
    identifier: tokenId,
    creator: { "@type": "Person", identifier: nft.creator },
    dateCreated: nft.blockTimestamp
      ? new Date(nft.blockTimestamp * 1000).toISOString()
      : undefined,
    contentUrl: picture,
    mainEntityOfPage: nft.externalUrl ?? undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          // Names and descriptions come from whoever minted, so `<` is escaped
          // to keep them from closing this tag.
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <article aria-labelledby="nft-heading">
        <TokenArt nft={nft} />
        <div className="section gap-x-[6vw] md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div className="grid content-start gap-4.5">
            <h1 id="nft-heading" className="wrap-anywhere">
              {nft.name}
            </h1>
            {nft.description && (
              <p className="max-w-[66ch] whitespace-pre-line wrap-anywhere">
                {nft.description}
              </p>
            )}
            <OwnerActions nft={nft} />
            {nft.externalUrl && (
              <ExternalLink
                href={nft.externalUrl}
                className="btn btn-quiet justify-self-start px-0"
              >
                {fill(t.nft.visit, {
                  host: new URL(nft.externalUrl).hostname.replace(/^www\./, ""),
                })}
              </ExternalLink>
            )}
            <section className="grid justify-items-start gap-3 rounded-card bg-surface p-5.5">
              <h2>{t.nft.keptTitle}</h2>
              <p>{t.nft.keptText}</p>
              <KeptFacts nft={nft} i18n={i18n} />
              <Link
                href={path(Routes.WHY_IT_LASTS)}
                className="btn btn-quiet px-0"
              >
                {t.ui.nav.why}
              </Link>
            </section>
          </div>
          <Facts facts={factsOf(nft, i18n)} />
        </div>
      </article>
      <nav
        aria-label={t.nft.more}
        className="section flex flex-wrap justify-between gap-2 pt-0"
      >
        {hasNeighbours && (
          <Link href={path(nftRoute(older.tokenId))} className="btn">
            <Icon name="left" />
            {t.nft.previous}
          </Link>
        )}
        <Link href={path(Routes.BROWSE)} className="btn btn-quiet mx-auto max-md:order-last max-md:basis-full">
          {t.nft.all}
        </Link>
        {hasNeighbours && (
          <Link href={path(nftRoute(newer.tokenId))} className="btn">
            {t.nft.next}
            <Icon name="right" />
          </Link>
        )}
      </nav>
    </>
  );
};

export default NFTDetailPage;
