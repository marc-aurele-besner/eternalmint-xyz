/** Pages without their language. `path()` from the i18n helpers adds it. */
export enum Routes {
  HOME = "/",
  CREATE = "/create",
  BROWSE = "/browse",
  MY_NFTS = "/my-nfts",
  HOW_IT_WORKS = "/how-it-works",
  WHY_IT_LASTS = "/why-it-lasts",
}

export const nftRoute = (tokenId: string) => `/nft/${tokenId}`;
