"use client";

import { useConnectModal } from "@rainbow-me/rainbowkit";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useAccount, useReadContract } from "wagmi";
import { APP_CONFIG } from "@/config/app";
import { currentChain } from "@/config/chains";
import { TOKEN_READ_ABI } from "@/constants/contract";
import { Routes } from "@/constants/routes";
import { NFT } from "@/types";
import { formatCopies } from "@/utils/format";
import { Salon } from "./Gallery";
import { Notice } from "./Notice";
import { TransferButton } from "./TransferButton";
import { Unavailable } from "./Unavailable";

const fetchTokens = async (): Promise<NFT[]> => {
  const res = await fetch("/api/tokens");
  if (!res.ok) throw new Error(`Token list answered ${res.status}`);
  return res.json();
};

/** What the connected wallet made or holds, with its live balance of each. */
export const Collection: React.FC = () => {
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
    return <p role="status">Looking for your wallet…</p>;
  }
  if (!address) {
    return (
      <Notice
        title="Connect to see your works"
        actions={
          <button type="button" onClick={openConnectModal} className="btn">
            Connect wallet
          </button>
        }
      >
        Your wallet address is how we know which works are yours. Connecting
        costs nothing and moves nothing.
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
        title="Your collection did not load"
        action={
          <button
            type="button"
            className="btn"
            onClick={() =>
              tokens.isError ? tokens.refetch() : balances.refetch()
            }
          >
            Try again
          </button>
        }
      />
    );
  }
  if (!tokens.data || (tokens.data.length > 0 && !balances.data)) {
    return (
      <div
        role="status"
        aria-label="Loading your collection"
        className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3"
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="aspect-square animate-pulse bg-surface motion-reduce:animate-none"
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
        title="Nothing here yet"
        actions={
          <Link href={Routes.CREATE} className="btn btn-mint">
            Add your first work
          </Link>
        }
      >
        Pick a picture, give it a name, and it will hang here.
      </Notice>
    );
  }
  return (
    <Salon
      nfts={mine}
      renderExtra={(nft) => (
        <>
          <p className="font-bold">
            You hold {formatCopies(held.get(nft.tokenId)!)}
          </p>
          <TransferButton
            nft={nft}
            available={held.get(nft.tokenId)!}
            onTransferred={balances.refetch}
          />
        </>
      )}
    />
  );
};
