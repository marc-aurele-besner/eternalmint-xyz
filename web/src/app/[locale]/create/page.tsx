import type { Metadata } from "next";
import { CreatePreview } from "@/components/CreatePreview";
import { MintPanel } from "@/components/MintPanel";
import { Routes } from "@/constants/routes";
import { pageMetadata } from "@/i18n/metadata";
import { i18nFrom, LocaleParams } from "@/i18n/server";

export const generateMetadata = async ({
  params,
}: LocaleParams): Promise<Metadata> => {
  const { locale, t } = await i18nFrom(params);
  return pageMetadata({ locale, path: Routes.CREATE, ...t.meta.create });
};

export default async function CreatePage({ params }: LocaleParams) {
  const { t } = await i18nFrom(params);
  return (
    <div className="grid items-start gap-gutter px-gutter pt-2 pb-gutter md:grid-cols-[minmax(320px,440px)_minmax(0,1fr)]">
      <MintPanel heading={<h1>{t.ui.form.title}</h1>} />
      <CreatePreview>
        <div className="mt-5 grid justify-items-start gap-2.5 text-left">
          <h2 className="text-lg">{t.tips.title}</h2>
          <ul className="grid list-disc gap-1.5 pl-5 text-muted">
            {t.tips.items.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>
      </CreatePreview>
    </div>
  );
}
