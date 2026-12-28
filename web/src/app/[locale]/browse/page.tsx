import type { Metadata } from "next";
import Link from "next/link";
import { Explorer } from "@/components/Explorer";
import { Notice } from "@/components/Notice";
import { Unavailable } from "@/components/Unavailable";
import { Routes } from "@/constants/routes";
import { pageMetadata } from "@/i18n/metadata";
import { i18nFrom, LocaleParams } from "@/i18n/server";
import { listTokens } from "@/lib/tokens";
import { NFT } from "@/types";

export const generateMetadata = async ({
  params,
}: LocaleParams): Promise<Metadata> => {
  const { locale, t } = await i18nFrom(params);
  return pageMetadata({ locale, path: Routes.BROWSE, ...t.meta.browse });
};

// Refresh every 5 minutes so newly minted NFTs surface without a redeploy.
export const revalidate = 300;

export default async function BrowsePage({ params }: LocaleParams) {
  const { t, path } = await i18nFrom(params);

  let nfts: NFT[] | null = null;
  try {
    nfts = await listTokens();
  } catch (error) {
    console.error("Failed to load the NFTs", error);
  }

  return (
    <div className="section">
      <div className="grid gap-2">
        <h1>{t.explore.title}</h1>
        <p className="lead">{t.explore.lead}</p>
      </div>
      {!nfts ? (
        <Unavailable title={t.home.failed} />
      ) : nfts.length ? (
        <Explorer nfts={nfts} />
      ) : (
        <Notice
          title={t.home.emptyTitle}
          actions={
            <Link href={path(Routes.CREATE)} className="btn btn-main">
              {t.ui.form.title}
            </Link>
          }
        >
          {t.home.emptyText}
        </Notice>
      )}
    </div>
  );
}
