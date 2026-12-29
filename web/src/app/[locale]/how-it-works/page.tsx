import type { Metadata } from "next";
import { ExternalLink } from "@/components/ExternalLink";
import { Facts } from "@/components/Facts";
import { Entry, Faq, Points } from "@/components/Faq";
import { GuideTabs } from "@/components/GuideTabs";
import { HowSteps } from "@/components/HowSteps";
import { APP_CONFIG, getContractUrl, REPOSITORY_URL } from "@/config/app";
import { Routes } from "@/constants/routes";
import { fill } from "@/i18n/createI18n";
import { pageMetadata } from "@/i18n/metadata";
import { i18nFrom, LocaleParams } from "@/i18n/server";
import { truncate } from "@/utils/format";

export const generateMetadata = async ({
  params,
}: LocaleParams): Promise<Metadata> => {
  const { locale, t } = await i18nFrom(params);
  return pageMetadata({ locale, path: Routes.HOW_IT_WORKS, ...t.meta.how });
};

export default async function HowItWorksPage({ params }: LocaleParams) {
  const i18n = await i18nFrom(params);
  const { t } = i18n;
  const { how, faq } = t;
  const { name, chainId, testnet } = APP_CONFIG.evmNetwork;

  const groups: { title: string; questions: Entry[] }[] = [
    {
      title: faq.creating,
      questions: [faq.start, faq.pictures, faq.copies, faq.change],
    },
    {
      title: faq.keeping,
      questions: [faq.eternal, faq.closes, faq.private, faq.computer],
    },
    {
      title: faq.owning,
      questions: [
        faq.send,
        faq.sell,
        faq.copyright,
        {
          title: faq.network.title,
          text: testnet ? faq.network.test : faq.network.main,
        },
      ],
    },
  ];

  return (
    <>
      <GuideTabs i18n={i18n} current={Routes.HOW_IT_WORKS} />
      <HowSteps i18n={i18n} as="h1" />

      <section className="section gap-x-[5vw] md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <h2>{how.needsTitle}</h2>
        <Points points={how.needs} />
      </section>

      <section className="section max-w-[860px]">
        <h2>{t.home.questions}</h2>
        {groups.map(({ title, questions }, i) => (
          <div key={title} className="mb-6 grid gap-2">
            <h3 className="font-semibold text-muted">{title}</h3>
            <Faq questions={questions} open={i === 0} />
          </div>
        ))}

        <h2>{how.wordsTitle}</h2>
        <Points points={how.words} className="md:grid-cols-2" />

        <h2 className="mt-6">{how.networkTitle}</h2>
        <Facts
          facts={[
            {
              label: how.network,
              value: testnet ? fill(how.testNetwork, { name }) : name,
            },
            { label: how.chainId, value: String(chainId) },
            { label: how.standard, value: "ERC-1155" },
            {
              label: how.contract,
              value: (
                <ExternalLink href={getContractUrl()}>
                  <span className="font-mono text-sm">
                    {truncate(APP_CONFIG.contract.address, 8, 6)}
                  </span>
                </ExternalLink>
              ),
              copy: APP_CONFIG.contract.address,
            },
            { label: how.storage, value: "Autonomys Auto-Drive" },
            { label: how.pictures, value: how.picturesValue },
            {
              label: how.source,
              value: (
                <ExternalLink href={REPOSITORY_URL}>
                  {how.sourceValue}
                </ExternalLink>
              ),
            },
          ]}
        />
      </section>
    </>
  );
}
