import "server-only";
import { unstable_cache } from "next/cache";
import { maxUint256 } from "viem";
import { isValidUrl } from "@/config/app";
import { NFT, TokenRecord } from "@/types";
import { DEFAULT_ART, describeArt } from "./art";
import { readTokenFromChain, readTokensFromChain } from "./chain";
import { cidFromUrl } from "./cid";
import { readMetadata } from "./storage";
import { queryLatestTokens, queryTokenById } from "./subgraph";

/** Most tokens a page will list. */
export const LIST_LIMIT = 100;

const isTokenId = (value: string) =>
  /^\d{1,78}$/.test(value) && BigInt(value) <= maxUint256;

// Addressed by its contents, so a good answer never goes stale. A failure
// throws, and a throw is not cached.
const cachedMetadata = unstable_cache(readMetadata, ["nft-metadata"]);

const orNull = async <T>(label: string, work: Promise<T>): Promise<T | null> => {
  try {
    return await work;
  } catch (error) {
    console.warn(`${label}:`, error instanceof Error ? error.message : error);
    return null;
  }
};

/** Missing metadata or art falls back per token, never blanking the list. */
export const toNft = async (record: TokenRecord): Promise<NFT> => {
  const metadata = await orNull(
    `Failed to read metadata ${record.cid}`,
    cachedMetadata(record.cid),
  );
  const imageCid = cidFromUrl(metadata?.image);
  const art = imageCid
    ? await orNull(`Failed to read art ${imageCid}`, describeArt(imageCid))
    : null;

  return {
    ...record,
    name: metadata?.name || `NFT #${record.tokenId.slice(0, 8)}`,
    description: metadata?.description ?? "",
    imageCid,
    externalUrl: isValidUrl(metadata?.external_url)
      ? metadata!.external_url!.trim()
      : null,
    art: art ?? DEFAULT_ART,
  };
};

/**
 * On-chain records, newest first. The subgraph is quicker and knows dates, but
 * it can be down or behind, and an empty answer from it once hid every token
 * on the site. The contract is the source of truth, so it has the last word.
 */
export const listTokenRecords = async (
  limit = LIST_LIMIT,
): Promise<TokenRecord[]> => {
  const indexed = await orNull(
    "Subgraph did not answer, reading the contract",
    queryLatestTokens(limit),
  );
  return indexed?.length ? indexed : readTokensFromChain(limit);
};

/** Throws when neither the subgraph nor the contract can be read. */
export const listTokens = async (limit = LIST_LIMIT): Promise<NFT[]> =>
  Promise.all((await listTokenRecords(limit)).map(toNft));

/** Null when the token does not exist; throws when nothing could be read. */
export const getToken = async (tokenId: string): Promise<NFT | null> => {
  if (!isTokenId(tokenId)) return null;
  const record =
    (await orNull(
      "Subgraph did not answer, reading the contract",
      queryTokenById(tokenId),
    )) ?? (await readTokenFromChain(tokenId));
  return record ? toNft(record) : null;
};
