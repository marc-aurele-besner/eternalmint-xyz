"use client";

import {
  useAccountModal,
  useChainModal,
  useConnectModal,
} from "@rainbow-me/rainbowkit";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccount } from "wagmi";
import { Routes } from "@/constants/routes";
import { stripLocale } from "@/i18n/config";
import { fill } from "@/i18n/createI18n";
import { useI18n } from "@/i18n/I18nProvider";
import { truncateAddress } from "@/utils/format";
import { Brand } from "./Brand";
import { PreferencePickers } from "./Preferences";

const navLink =
  "rounded-full px-2.5 py-[11px] whitespace-nowrap hover:bg-surface aria-[current=page]:bg-surface aria-[current=page]:font-[650] max-md:px-[9px] max-md:text-[15px] xl:px-3.5";

export const Header: React.FC = () => {
  const { t, path } = useI18n();
  const page = stripLocale(usePathname());
  const { openConnectModal } = useConnectModal();
  const { openAccountModal } = useAccountModal();
  const { openChainModal } = useChainModal();
  const { address } = useAccount();

  const link = (href: Routes, text: React.ReactNode, on: Routes[] = [href]) => (
    <Link
      href={path(href)}
      aria-current={on.includes(page as Routes) ? "page" : undefined}
      className={navLink}
    >
      {text}
    </Link>
  );

  return (
    <header className="sticky top-0 z-10 flex h-(--header) items-center gap-1.5 bg-background px-gutter max-nav:flex-wrap max-nav:content-center max-nav:gap-y-0.5 xl:gap-3">
      <Brand
        href={path(Routes.HOME)}
        label={t.nav.home}
        className={address ? "max-[430px]:hidden" : ""}
      />
      <nav
        aria-label={t.nav.primary}
        className="ml-auto flex max-nav:order-last max-nav:-mx-2 max-nav:w-[calc(100%+16px)] max-md:justify-between"
      >
        {link(Routes.HOME, t.nav.create, [Routes.HOME, Routes.CREATE])}
        {link(Routes.BROWSE, t.nav.explore)}
        {link(Routes.MY_NFTS, t.nav.mine)}
        {/* Phones have room for one guide link, so it stands for both. */}
        <span className="contents md:hidden">
          {link(Routes.HOW_IT_WORKS, t.nav.guide, [
            Routes.HOW_IT_WORKS,
            Routes.WHY_IT_LASTS,
          ])}
        </span>
        <span className="hidden md:contents">
          {link(Routes.HOW_IT_WORKS, t.nav.how)}
          {link(Routes.WHY_IT_LASTS, t.nav.why)}
        </span>
      </nav>
      <div className="flex items-center gap-1.5 max-nav:ml-auto">
        <PreferencePickers />
        {address ? (
          <button
            type="button"
            // On another network there is no account window, only this one.
            onClick={() => (openAccountModal ?? openChainModal)?.()}
            aria-label={fill(t.wallet.account, { address })}
            className="btn max-md:px-3 max-md:text-sm"
          >
            {truncateAddress(address)}
          </button>
        ) : (
          <button
            type="button"
            onClick={openConnectModal}
            aria-label={t.wallet.connect}
            className="btn max-md:px-3 max-md:text-sm"
          >
            <span className="max-xl:hidden">{t.wallet.connect}</span>
            <span className="xl:hidden">{t.wallet.connectShort}</span>
          </button>
        )}
      </div>
    </header>
  );
};
