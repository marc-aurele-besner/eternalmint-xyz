"use client";

import Link from "next/link";
import { Notice } from "@/components/Notice";
import { Routes } from "@/constants/routes";
import { useI18n } from "@/i18n/I18nProvider";

export default function NotFound() {
  const { t, path } = useI18n();
  return (
    <div className="px-gutter py-10">
      <Notice
        as="h1"
        title={t.missing.title}
        actions={
          <>
            <Link href={path(Routes.BROWSE)} className="btn">
              {t.missing.browse}
            </Link>
            <Link href={path(Routes.HOME)} className="btn btn-quiet">
              {t.missing.home}
            </Link>
          </>
        }
      >
        {t.missing.text}
      </Notice>
    </div>
  );
}
