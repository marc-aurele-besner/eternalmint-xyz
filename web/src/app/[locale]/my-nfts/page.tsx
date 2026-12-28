import type { Metadata } from "next";
import { Collection } from "@/components/Collection";
import { Points } from "@/components/Faq";
import { Routes } from "@/constants/routes";
import { pageMetadata } from "@/i18n/metadata";
import { i18nFrom, LocaleParams } from "@/i18n/server";

// Wallet-bound page: no public content to index and the address query varies
// per visitor, so we explicitly opt out of search-engine indexing.
export const generateMetadata = async ({
  params,
}: LocaleParams): Promise<Metadata> => {
  const { locale, t } = await i18nFrom(params);
  return {
    ...pageMetadata({ locale, path: Routes.MY_NFTS, ...t.meta.mine }),
    robots: {
      index: false,
      follow: false,
      googleBot: { index: false, follow: false },
    },
  };
};

export default async function MyNftsPage({ params }: LocaleParams) {
  const { t } = await i18nFrom(params);
  return (
    <div className="section max-w-[860px]">
      <h1>{t.ui.nav.mine}</h1>
      <Collection>
        <section className="mt-6 grid gap-6 pt-9">
          <h2>{t.mineHelp.title}</h2>
          <Points points={t.mineHelp.items} />
        </section>
      </Collection>
    </div>
  );
}
