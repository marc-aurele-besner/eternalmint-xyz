"use client";

import { fill } from "@/i18n/createI18n";
import { useI18n } from "@/i18n/I18nProvider";
import { useMint } from "@/lib/mintStore";

/** What the NFT will look like, filled in while its maker types. */
export const CreatePreview: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { t } = useI18n();
  const { picture, draft } = useMint();
  return (
    <div className="grid content-center justify-items-center gap-3.5 rounded-card bg-surface p-[clamp(20px,4vw,48px)] text-center md:min-h-[calc(100svh-96px)]">
      <p className="text-sm text-muted">{t.form.preview}</p>
      {picture ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={picture.url}
          alt={fill(t.form.picture, { file: picture.file.name })}
          className="max-h-[56svh] w-full max-w-[460px] rounded-card object-contain"
        />
      ) : (
        <div className="grid aspect-square max-h-[56svh] w-full max-w-[460px] place-items-center rounded-card bg-background text-muted">
          {t.form.previewEmpty}
        </div>
      )}
      <h2 className="max-w-full wrap-anywhere">
        {draft.name.trim() || t.form.name}
      </h2>
      <p className="max-w-[60ch] wrap-anywhere whitespace-pre-line">
        {draft.description.trim() || t.form.descriptionShort}
      </p>
      {children}
    </div>
  );
};
