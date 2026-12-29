"use client";

import { getContractUrl } from "@/config/app";
import { useI18n } from "@/i18n/I18nProvider";
import { ExternalLink } from "./ExternalLink";
import { Notice } from "./Notice";

/** For when neither the index nor the contract could be read. */
export const Unavailable: React.FC<{
  title: string;
  as?: "h1" | "h2";
  action?: React.ReactNode;
}> = ({ title, as, action }) => {
  const t = useI18n().t.unavailable;
  return (
    <Notice
      title={title}
      as={as}
      role="alert"
      actions={
        <>
          {action}
          <ExternalLink href={getContractUrl()} className="btn">
            {t.contract}
          </ExternalLink>
        </>
      }
    >
      {t.text}
    </Notice>
  );
};
