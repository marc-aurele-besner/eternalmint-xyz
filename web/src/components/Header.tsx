"use client";

import { useAccountModal, useConnectModal } from "@rainbow-me/rainbowkit";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAccount } from "wagmi";
import { Routes } from "../constants/routes";
import { truncateAddress } from "../utils/format";
import { FloorPlan } from "./FloorPlan";

const LINKS = [
  { href: Routes.BROWSE, text: "Gallery" },
  { href: Routes.CREATE, text: "Add your work" },
];

export const Header: React.FC<{ className?: string }> = ({
  className = "",
}) => {
  const pathname = usePathname();
  const { openConnectModal } = useConnectModal();
  const { openAccountModal } = useAccountModal();
  const { address, isConnected } = useAccount();
  const [planOpen, setPlanOpen] = useState(false);

  const links = isConnected
    ? [...LINKS, { href: Routes.MY_NFTS, text: "Your collection" }]
    : LINKS;

  return (
    <header
      className={`flex h-[78px] items-center gap-x-1 px-[clamp(16px,3vw,44px)] md:gap-x-5 ${className}`}
    >
      <Link
        href={Routes.HOME}
        aria-label="Eternal Mint, home"
        className="mr-auto flex min-h-11 items-center gap-2.5 text-[21px] font-light tracking-tight"
      >
        <Image src="/logo.svg" alt="" width={40} height={40} unoptimized />
        <span className="whitespace-nowrap max-md:hidden">
          <b className="font-extrabold">Eternal</b> Mint
        </span>
      </Link>
      <nav aria-label="Primary" className="flex max-md:hidden">
        {links.map(({ href, text }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className="px-3 py-2.5 font-bold decoration-[3px] underline-offset-8 hover:underline aria-[current=page]:underline"
          >
            {text}
          </Link>
        ))}
      </nav>
      <button
        type="button"
        onClick={() => setPlanOpen(true)}
        className="btn btn-quiet"
      >
        Floor plan
      </button>
      <button
        type="button"
        onClick={address ? openAccountModal : openConnectModal}
        className="btn max-md:px-3 max-md:text-[15px]"
      >
        {address ? truncateAddress(address) : "Connect wallet"}
      </button>
      {planOpen && <FloorPlan onClose={() => setPlanOpen(false)} />}
    </header>
  );
};
