import type { Metadata } from "next";
import Link from "next/link";
import { Art } from "@/components/Art";
import { Entry, Faq, Points } from "@/components/Faq";
import { HowSteps } from "@/components/HowSteps";
import { MintPanel } from "@/components/MintPanel";
import { Notice } from "@/components/Notice";
import { Pieces } from "@/components/Pieces";
import { Unavailable } from "@/components/Unavailable";
import { WorkCard } from "@/components/WorkCard";
import { nftRoute, Routes } from "@/constants/routes";
import { pageMetadata } from "@/i18n/metadata";
import { I18n, i18nFrom, LocaleParams } from "@/i18n/server";
import { listTokens } from "@/lib/tokens";
import { NFT } from "@/types";

export const generateMetadata = async ({
  params,
}: LocaleParams): Promise<Metadata> => {
  const { locale, t } = await i18nFrom(params);
  return pageMetadata({
    locale,
    path: Routes.HOME,
    ...t.meta.home,
    absolute: true,
  });
};

// ISR: refresh every 5 minutes so freshly minted NFTs show up without a
// redeploy.
export const revalidate = 300;

const FEED_LENGTH = 6;

/** Real NFTs that show what one can be for. Each needs its own words. */
const IDEAS = [
  {
    text: "thanks",
    tokenId:
      "45958118175671759888948360166412024998057593291628297421116974760880068250517",
  },
  {
    text: "event",
    tokenId:
      "110482194080573399151784773669740248752811758882867326500901399834990738584230",
  },
  {
    text: "launch",
    tokenId:
      "37741805690704728567750116960153675429918196095338692439565409925484951668404",
  },
] as const;

const Feed: React.FC<{ nfts: NFT[] | null; i18n: I18n }> = ({
  nfts,
  i18n: { t, path, copies, number },
}) => {
  if (!nfts) return <Unavailable title={t.home.failed} />;
  if (!nfts.length) {
    return <Notice title={t.home.emptyTitle}>{t.home.emptyText}</Notice>;
  }
  return (
    <>
      <ul className="mb-6 grid gap-gutter">
        {nfts.slice(0, FEED_LENGTH).map((nft, i) => (
          <WorkCard
            key={nft.tokenId}
            nft={nft}
            href={path(nftRoute(nft.tokenId))}
            copies={copies(nft.supply)}
            sizes="(width < 48rem) 92vw, 62vw"
            tall
            eager={i === 0}
          />
        ))}
      </ul>
      <Link href={path(Routes.BROWSE)} className="btn">
        {t.home.all.replace("{n}", number(nfts.length))}
      </Link>
    </>
  );
};

const Ideas: React.FC<{ nfts: NFT[]; i18n: I18n }> = ({
  nfts,
  i18n: { t, path },
}) => {
  // On a contract without these NFTs the section stays out.
  const ideas = IDEAS.flatMap(({ text, tokenId }) => {
    const nft = nfts.find((other) => other.tokenId === tokenId);
    return nft ? [{ nft, ...t.ideas[text] }] : [];
  });
  if (!ideas.length) return null;
  return (
    <section className="section">
      <h2>{t.ideas.title}</h2>
      <ul className="grid gap-x-6 gap-y-8 md:grid-cols-3">
        {ideas.map(({ nft, title, text }) => (
          <li key={nft.tokenId} className="rise grid content-start gap-1.5">
            <Link
              href={path(nftRoute(nft.tokenId))}
              className="group grid gap-3.5"
            >
              <Art
                nft={nft}
                sizes="(width < 48rem) 92vw, 360px"
                className="aspect-4/3 rounded-card object-cover"
              />
              <h3 className="text-xl underline-offset-3 group-hover:underline">
                {title}
              </h3>
            </Link>
            <p>{text}</p>
            <p className="text-sm text-muted">{nft.name}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default async function HomePage({ params }: LocaleParams) {
  const i18n = await i18nFrom(params);
  const { t, path } = i18n;

  let nfts: NFT[] | null = null;
  try {
    nfts = await listTokens();
  } catch (error) {
    // The form still works without the list, so keep the rest of the page.
    console.error("Failed to load the latest NFTs", error);
  }
  const pictured = nfts?.find((nft) => nft.imageCid)?.imageCid;
  const { start, eternal, change, closes, send } = t.faq;
  const questions: Entry[] = [start, eternal, change, closes, send];

  return (
    <>
      <div className="grid items-start gap-gutter px-gutter pt-2 pb-gutter md:grid-cols-[minmax(320px,440px)_minmax(0,1fr)]">
        <MintPanel
          heading={
            <div className="grid gap-3">
              <h1>{t.home.title}</h1>
              <p className="lead">{t.home.lead}</p>
            </div>
          }
        />
        <section aria-label={t.home.feed}>
          <Feed nfts={nfts} i18n={i18n} />
        </section>
      </div>

      <HowSteps i18n={i18n} />

      <section
        className={`section items-center gap-[7vw] ${pictured ? "md:grid-cols-2" : ""}`}
      >
        {pictured && <Pieces cid={pictured} />}
        <div className="grid justify-items-start gap-5.5">
          <h2>{t.why.teaserTitle}</h2>
          <p className="lead">{t.why.teaserText}</p>
          <Points points={t.why.teaser} className="" />
          <Link href={path(Routes.WHY_IT_LASTS)} className="btn">
            {t.why.teaserAction}
          </Link>
        </div>
      </section>

      <Ideas nfts={nfts ?? []} i18n={i18n} />

      <section className="section max-w-[860px]">
        <h2>{t.home.questions}</h2>
        <Faq questions={questions} open />
        <Link
          href={path(Routes.HOW_IT_WORKS)}
          className="btn justify-self-start"
        >
          {t.home.allQuestions}
        </Link>
      </section>
    </>
  );
}
