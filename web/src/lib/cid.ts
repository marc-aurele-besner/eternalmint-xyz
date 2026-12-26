const CID_PATTERN = /^baf[a-z2-7]{20,100}$/;

export const isCid = (value: string): boolean => CID_PATTERN.test(value);

/** Picture URLs written at mint time all end with the CID, whatever the host. */
export const cidFromUrl = (url: string | undefined | null): string | null => {
  const last = url?.split(/[?#]/)[0].split("/").pop() ?? "";
  return isCid(last) ? last : null;
};

/** Widths `/api/art` will render. Kept short so its cache stays small. */
export const ART_WIDTHS = [320, 640, 1080] as const;

export const artUrl = (cid: string, width: (typeof ART_WIDTHS)[number]) =>
  `/api/art/${cid}?w=${width}`;
