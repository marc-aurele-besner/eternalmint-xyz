import { TokenRecord } from "@/types";

const FIELDS = `
  tokenId
  creator
  supply
  cid
  blockNumber
  blockTimestamp
  transactionHash
`;

const LATEST_QUERY = `
  query NftMinteds($first: Int!) {
    nftMinteds(first: $first, orderBy: blockTimestamp, orderDirection: desc) {${FIELDS}}
  }
`;

const BY_TOKEN_ID_QUERY = `
  query NftMintedByTokenId($tokenId: BigInt!) {
    nftMinteds(where: { tokenId: $tokenId }, first: 1) {${FIELDS}}
  }
`;

/** BigInt fields arrive as strings. */
type NftMinted = Record<
  "tokenId" | "creator" | "supply" | "cid" | "blockNumber" | "blockTimestamp" | "transactionHash",
  string
>;

/** Throws on transport, HTTP, or GraphQL errors so callers can fall back. */
const query = async (
  text: string,
  variables: Record<string, unknown>,
): Promise<TokenRecord[]> => {
  const endpoint = process.env.NEXT_PUBLIC_SUBGRAPH_API;
  if (!endpoint) {
    throw new Error("NEXT_PUBLIC_SUBGRAPH_API is not configured");
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: text, variables }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    throw new Error(`Subgraph request failed: ${res.status} ${res.statusText}`);
  }

  const payload = (await res.json()) as {
    data?: { nftMinteds: NftMinted[] };
    errors?: Array<{ message: string }>;
  };
  if (payload.errors?.length) {
    throw new Error(payload.errors.map((e) => e.message).join("; "));
  }

  return (payload.data?.nftMinteds ?? []).map((item) => ({
    tokenId: String(item.tokenId),
    creator: item.creator,
    supply: Number(item.supply),
    cid: item.cid,
    blockNumber: Number(item.blockNumber),
    blockTimestamp: Number(item.blockTimestamp),
    transactionHash: item.transactionHash,
  }));
};

export const queryLatestTokens = (limit: number) =>
  query(LATEST_QUERY, { first: limit });

export const queryTokenById = async (tokenId: string) =>
  (await query(BY_TOKEN_ID_QUERY, { tokenId }))[0] ?? null;
