import Link from "next/link";
import { Routes } from "@/constants/routes";
import { I18n } from "@/i18n/server";

/** The two guide pages side by side, for phones, where the header has one link for both. */
export const GuideTabs: React.FC<{
  i18n: I18n;
  current: Routes.HOW_IT_WORKS | Routes.WHY_IT_LASTS;
}> = ({ i18n: { t, path }, current }) => (
  <nav
    aria-label={t.ui.nav.guide}
    className="mx-auto flex max-w-[1360px] gap-1 px-[calc(var(--spacing-gutter)-14px)] pt-4 pb-2 md:hidden"
  >
    {(
      [
        [Routes.HOW_IT_WORKS, t.ui.nav.how],
        [Routes.WHY_IT_LASTS, t.ui.nav.why],
      ] as const
    ).map(([route, text]) => (
      <Link
        key={route}
        href={path(route)}
        aria-current={route === current ? "page" : undefined}
        className="grid min-h-11 place-items-center rounded-full px-3.5 font-semibold aria-[current=page]:bg-surface"
      >
        {text}
      </Link>
    ))}
  </nav>
);
