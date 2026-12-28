"use client";

import { useConnectModal } from "@rainbow-me/rainbowkit";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useAccount, useReadContract } from "wagmi";
import { APP_CONFIG } from "@/config/app";
import { currentChain } from "@/config/chains";
import { TOKEN_READ_ABI } from "@/constants/contract";
import { nftRoute, Routes } from "@/constants/routes";
import { fill } from "@/i18n/createI18n";
import { useI18n } from "@/i18n/I18nProvider";
import { NFT } from "@/types";
import { Art } from "./Art";
import { Notice } from "./Notice";
import { TransferButton } from "./TransferButton";
import { Unavailable } from "./Unavailable";

const fetchTokens = async (): Promise<NFT[]> => {
  const res = await fetch("/api/tokens");
  if (!res.ok) throw new Error(`Token list answered ${res.status}`);
  return res.json();
};

/**
 * What the connected wallet made or holds, with its live balance of each.
 * `children` is shown under the list, once there is one.
 */
export const Collection: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { t, path, copies, date } = useI18n();
  const { address, status } = useAccount();
  const { openConnectModal } = useConnectModal();
  const tokens = useQuery({
    queryKey: ["tokens"],
    queryFn: fetchTokens,
    enabled: !!address,
  });
  const balances = useReadContract({
    address: APP_CONFIG.contract.address as `0x${string}`,
    abi: TOKEN_READ_ABI,
    functionName: "balanceOfBatch",
    args: address &&
      tokens.data && [
        tokens.data.map(() => address),
        tokens.data.map((nft) => BigInt(nft.tokenId)),
      ],
    chainId: currentChain.id,
    query: { enabled: !!address && !!tokens.data?.length },
  });

  if (!address && (status === "connecting" || status === "reconnecting")) {
    return <p role="status">{t.wallet.looking}</p>;
  }
  if (!address) {
    return (
      <Notice
        title={t.mine.connectTitle}
        actions={
          <button type="button" onClick={openConnectModal} className="btn">
            {t.wallet.connect}
          </button>
        }
      >
        {t.mine.connectText}
      </Notice>
    );
  }
  // A failed refresh keeps showing what is already there.
  if (
    (tokens.isError && !tokens.data) ||
    (balances.isError && !balances.data)
  ) {
    return (
      <Unavailable
        title={t.mine.failed}
        action={
          <button
            type="button"
            className="btn"
            onClick={() =>
              tokens.isError ? tokens.refetch() : balances.refetch()
            }
          >
            {t.mine.retry}
          </button>
        }
      />
    );
  }
  if (!tokens.data || (tokens.data.length > 0 && !balances.data)) {
    return (
      <div role="status" aria-label={t.mine.loading} className="grid gap-3.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-19 rounded-card bg-surface motion-safe:animate-pulse"
          />
        ))}
      </div>
    );
  }

  const held = new Map(
    tokens.data.map((nft, i) => [nft.tokenId, Number(balances.data?.[i] ?? 0)]),
  );
  const mine = tokens.data.filter(
    (nft) =>
      nft.creator.toLowerCase() === address.toLowerCase() ||
      held.get(nft.tokenId)! > 0,
  );

  if (!mine.length) {
    return (
      <Notice
        title={t.mine.emptyTitle}
        actions={
          <Link href={path(Routes.CREATE)} className="btn btn-main">
            {t.mine.emptyAction}
          </Link>
        }
      >
        {t.mine.emptyText}
      </Notice>
    );
  }
  return (
    <>
      <ul>
        {mine.map((nft) => {
          const available = held.get(nft.tokenId)!;
          const created =
            nft.blockTimestamp &&
            fill(t.mine.createdOn, { date: date(nft.blockTimestamp) });
          return (
            <li
              key={nft.tokenId}
              className="grid grid-cols-[60px_minmax(0,1fr)_auto] items-center gap-3 border-b border-border py-3.5 md:grid-cols-[76px_minmax(0,1fr)_auto] md:gap-4.5"
            >
              <Art
                nft={nft}
                sizes="76px"
                className="aspect-square rounded-[10px] object-cover"
              />
              <div className="grid gap-0.5">
                <Link
                  href={path(nftRoute(nft.tokenId))}
                  className="font-semibold wrap-anywhere underline-offset-3 hover:underline"
                >
                  {nft.name}
                </Link>
                <span className="text-sm text-muted">
                  {[copies(available), created].filter(Boolean).join(", ")}
                </span>
              </div>
              <TransferButton
                nft={nft}
                available={available}
                onTransferred={balances.refetch}
              />
            </li>
          );
        })}
      </ul>
      {children}
    </>
  );
};
