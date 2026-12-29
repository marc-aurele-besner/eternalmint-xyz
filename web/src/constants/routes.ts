export enum Routes {
  HOME = "/",
  CREATE = "/create",
  BROWSE = "/browse",
  MY_NFTS = "/my-nfts",
  HOW_IT_WORKS = "/how-it-works",
}

export const nftRoute = (tokenId: string) => `/nft/${tokenId}`;
