"use client";

import { useAccount, useReadContract } from "wagmi";
import { APP_CONFIG } from "@/config/app";
import { currentChain } from "@/config/chains";
import { TOKEN_READ_ABI } from "@/constants/contract";
import { fill } from "@/i18n/createI18n";
import { useI18n } from "@/i18n/I18nProvider";
import { NFT } from "@/types";
import { TransferButton } from "./TransferButton";

/** Shown on an NFT's page only to a wallet that made it or holds some of it. */
export const OwnerActions: React.FC<{ nft: NFT }> = ({ nft }) => {
  const { t, copies } = useI18n();
  const { address } = useAccount();
  const { data, refetch } = useReadContract({
    address: APP_CONFIG.contract.address as `0x${string}`,
    abi: TOKEN_READ_ABI,
    functionName: "balanceOf",
    args: address && [address, BigInt(nft.tokenId)],
    chainId: currentChain.id,
    query: { enabled: !!address },
  });
  const available = Number(data ?? 0);
  // Stays mounted after the last copy goes, so the receipt can still be read.
  if (!address || data === undefined) return null;
  if (available === 0 && address.toLowerCase() !== nft.creator.toLowerCase()) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <TransferButton
        nft={nft}
        available={available}
        onTransferred={refetch}
        className="btn-main"
      />
      <p>{fill(t.mine.hold, { copies: copies(available) })}</p>
    </div>
  );
};
