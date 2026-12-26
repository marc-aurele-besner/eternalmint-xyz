import { ART_WIDTHS, artUrl } from "@/lib/cid";
import { NFT } from "@/types";

interface ArtProps {
  nft: NFT;
  /** `sizes` attribute: how wide the picture is shown. */
  sizes: string;
  className?: string;
  /** Load at once, for the picture a page opens on. */
  eager?: boolean;
}

/** A work as a still. The small versions come from `/api/art`. */
export const Art: React.FC<ArtProps> = ({
  nft,
  sizes,
  className = "",
  eager = false,
}) => {
  if (!nft.imageCid) {
    return (
      <span
        className={`grid aspect-square w-full place-items-center bg-surface text-muted ${className}`}
      >
        No picture
      </span>
    );
  }
  const cid = nft.imageCid;
  return (
    // next/image would fetch and re-encode the full file, up to 20 MB, itself.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={artUrl(cid, 640)}
      srcSet={ART_WIDTHS.map((w) => `${artUrl(cid, w)} ${w}w`).join(", ")}
      sizes={sizes}
      alt={nft.name}
      width={nft.art.width}
      height={nft.art.height}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      style={
        nft.art.preview
          ? { background: `url(${nft.art.preview}) center / cover` }
          : undefined
      }
      className={`block h-auto w-full ${className}`}
    />
  );
};
