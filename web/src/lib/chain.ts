import "server-only";
import { unstable_cache } from "next/cache";
import { createPublicClient, http } from "viem";
import { APP_CONFIG } from "@/config/app";
import { currentChain } from "@/config/chains";
import { TOKEN_READ_ABI } from "@/constants/contract";
import { TokenRecord } from "@/types";

const address = APP_CONFIG.contract.address as `0x${string}`;
const contract = { address, abi: TOKEN_READ_ABI } as const;

const client = createPublicClient({
  chain: currentChain,
  transport: http(APP_CONFIG.evmNetwork.rpcUrl, { timeout: 10_000 }),
});

export const readTokenFromChain = async (
  tokenId: string,
): Promise<TokenRecord | null> => {
  const token = await client.readContract({
    ...contract,
    functionName: "getToken",
    args: [BigInt(tokenId)],
  });
  if (token.supply === BigInt(0)) return null;
  return {
    tokenId,
    creator: token.creator,
    supply: Number(token.supply),
    cid: token.cid,
  };
};

// The contract only ever appends, and never edits a token, so what sits at an
// index can be kept for good.
const readTokenAt = unstable_cache(
  async (_contract: string, index: number): Promise<TokenRecord> => {
    const tokenId = await client.readContract({
      ...contract,
      functionName: "getTokenIdByIndex",
      args: [BigInt(index)],
    });
    const token = await readTokenFromChain(tokenId.toString());
    if (!token) throw new Error(`No token at index ${index}`);
    return token;
  },
  ["token-at-index"],
);

/** Newest tokens first, read from the contract itself. */
export const readTokensFromChain = async (
  limit: number,
): Promise<TokenRecord[]> => {
  const count = Number(
    await client.readContract({ ...contract, functionName: "getTokenCount" }),
  );
  const size = Math.min(limit, count);
  return Promise.all(
    Array.from({ length: size }, (_, i) =>
      readTokenAt(`${currentChain.id}:${address}`, count - 1 - i),
    ),
  );
};
