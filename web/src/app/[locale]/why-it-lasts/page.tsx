import type { Metadata } from "next";
import Link from "next/link";
import { Art } from "@/components/Art";
import { Points } from "@/components/Faq";
import { GuideTabs } from "@/components/GuideTabs";
import { KeptFacts } from "@/components/KeptFacts";
import { Pieces } from "@/components/Pieces";
import { PixelDemo } from "@/components/PixelDemo";
import { APP_CONFIG } from "@/config/app";
import { nftRoute, Routes } from "@/constants/routes";
import { pageMetadata } from "@/i18n/metadata";
import { i18nFrom, LocaleParams } from "@/i18n/server";
import { listTokenRecords, toNft } from "@/lib/tokens";
import { NFT } from "@/types";

export const generateMetadata = async ({
  params,
}: LocaleParams): Promise<Metadata> => {
  const { locale, t } = await i18nFrom(params);
  return pageMetadata({ locale, path: Routes.WHY_IT_LASTS, ...t.meta.why });
};

export const revalidate = 300;

/** The newest NFT, or null: this page explains things without one too. */
const loadExample = async (): Promise<NFT | null> => {
  try {
    const [newest] = await listTokenRecords(1);
    const nft = newest && (await toNft(newest));
    return nft?.imageCid ? nft : null;
  } catch (error) {
    console.error("Failed to load an example NFT", error);
    return null;
  }
};

const pair =
  "section gap-x-[5vw] md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]";

export default async function WhyItLastsPage({ params }: LocaleParams) {
  const i18n = await i18nFrom(params);
  const { t, path } = i18n;
  const { why } = t;
  const example = await loadExample();
  const { testnet } = APP_CONFIG.evmNetwork;

  return (
    <>
      <GuideTabs i18n={i18n} current={Routes.WHY_IT_LASTS} />

      <section className="mt-2 grid items-center justify-center gap-[6vw] bg-surface px-gutter py-[clamp(32px,5vw,72px)] md:grid-cols-[minmax(0,620px)_minmax(0,460px)]">
        <div className="grid gap-4.5">
          <h1>{why.title}</h1>
          <p className="lead">{why.lead}</p>
        </div>
        {example?.imageCid && <Pieces cid={example.imageCid} />}
      </section>

      <section className="section gap-0">
        {why.reasons.map(({ title, text }) => (
          <div
            key={title}
            className="grid gap-x-[5vw] gap-y-2.5 border-b border-border py-7.5 last:border-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]"
          >
            <h2>{title}</h2>
            <p className="max-w-[66ch] text-lg">{text}</p>
          </div>
        ))}
      </section>

      <section className="section">
        <PixelDemo />
      </section>

      <section className="section">
        <h2>{why.versusTitle}</h2>
        {/* Explicit roles: a phone lays the rows out as blocks, which would
            otherwise stop this from being read as a table. */}
        <table role="table" className="w-full text-left max-md:block">
          <thead role="rowgroup" className="max-md:sr-only">
            <tr role="row">
              <td />
              {why.versusColumns.map((column) => (
                <th
                  key={column}
                  role="columnheader"
                  scope="col"
                  className="border-b border-border py-4 pr-5 font-[650] last:bg-surface last:pl-5"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup" className="max-md:block">
            {why.versus.map(({ title, cells }) => (
              <tr
                key={title}
                role="row"
                className="border-b border-border max-md:grid max-md:py-4.5"
              >
                <th
                  role="rowheader"
                  scope="row"
                  className="w-1/4 pr-5 align-top max-md:w-auto max-md:py-1 max-md:font-[650] md:py-4 md:font-medium md:text-muted"
                >
                  {title}
                </th>
                {cells.map((cell, i) => (
                  <td
                    key={why.versusColumns[i]}
                    role="cell"
                    className="w-1/4 pr-5 align-top last:bg-surface last:font-semibold max-md:grid max-md:w-auto max-md:grid-cols-[128px_minmax(0,1fr)] max-md:gap-3 max-md:py-1 max-md:last:-mx-2.5 max-md:last:mt-1 max-md:last:rounded-lg max-md:last:px-2.5 max-md:last:py-2 md:py-4 md:last:pl-5"
                  >
                    <span
                      aria-hidden="true"
                      className="font-normal text-muted md:hidden"
                    >
                      {why.versusColumns[i]}
                    </span>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className={pair}>
        <div className="grid content-start gap-3">
          <h2>{why.limitsTitle}</h2>
          <p className="lead">{why.limitsLead}</p>
        </div>
        <Points
          points={testnet ? [why.testLimit, ...why.limits] : why.limits}
          className="md:grid-cols-2"
        />
      </section>

      {example && (
        <section className={pair}>
          <div className="grid content-start gap-3">
            <h2>{why.checkTitle}</h2>
            <p className="lead">{why.checkLead}</p>
          </div>
          <div className="grid items-center gap-x-7 gap-y-4 md:grid-cols-[minmax(0,220px)_minmax(0,1fr)]">
            <Link href={path(nftRoute(example.tokenId))}>
              <Art
                nft={example}
                sizes="220px"
                className="h-auto rounded-card max-md:max-w-30"
              />
            </Link>
            <KeptFacts nft={example} i18n={i18n} />
          </div>
        </section>
      )}

      <section className="section justify-items-start">
        <h2>{why.endTitle}</h2>
        <p className="lead">{testnet ? why.endTest : why.endMain}</p>
        <Link
          href={path(Routes.CREATE)}
          className="btn btn-main min-h-14 text-lg"
        >
          {why.endAction}
        </Link>
      </section>
    </>
  );
}
