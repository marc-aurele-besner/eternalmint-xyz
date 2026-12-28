/** A token as the pages show it: the on-chain record plus its stored details. */
export type NFT = {
  tokenId: string;
  name: string;
  description: string;
  creator: string;
  /** Copies minted. What a wallet holds now comes from `balanceOf`. */
  supply: number;
  /** CID of the metadata JSON written on chain. */
  cid: string;
  /** CID of the picture, or null when the metadata has none. */
  imageCid: string | null;
  externalUrl: string | null;
  art: ArtInfo;
  /** Only the subgraph knows these; missing when the contract was read directly. */
  blockNumber?: number;
  blockTimestamp?: number;
  transactionHash?: string;
};

export type ArtInfo = {
  width: number;
  height: number;
  animated: boolean;
  /** Tiny data URL that stands in while the picture loads. */
  preview?: string;
};

/** The on-chain record, from the subgraph or from the contract. */
export type TokenRecord = {
  tokenId: string;
  creator: string;
  supply: number;
  cid: string;
  blockNumber?: number;
  blockTimestamp?: number;
  transactionHash?: string;
};

export type Metadata = {
  image: string;
  name: string;
  description: string;
  external_url: string;
};

export type MintStage = "picture" | "metadata" | "token";

/** Why a mint stopped. `ui.failure` in the translations words each of them. */
export type MintFailure = "tooLarge" | "refused" | "unfinished";

export type MintResult = {
  tokenId: string;
  txHash: string;
  cids: { image: string; metadata: string };
};

/** One line of the `/api/mint` response, which streams as the mint advances. */
export type MintUpdate =
  | { stage: MintStage }
  | { result: MintResult }
  | { error: string };
