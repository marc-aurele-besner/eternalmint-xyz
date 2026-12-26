import Link from "next/link";
import { nftRoute } from "@/constants/routes";
import { NFT } from "@/types";
import { formatCopies, formatDate, truncateAddress } from "@/utils/format";

interface PlaqueProps {
  nft: NFT;
  className?: string;
  children?: React.ReactNode;
}

/** The label beside a work. */
export const Plaque: React.FC<PlaqueProps> = ({
  nft,
  className = "w-[230px]",
  children,
}) => (
  <div
    className={`plaque paper grid justify-items-start gap-2 px-[18px] py-4 text-sm ${className}`}
  >
    <h2 className="text-[19px] leading-tight wrap-anywhere">
      <Link href={nftRoute(nft.tokenId)} className="hover:underline">
        {nft.name}
      </Link>
    </h2>
    <p className="text-muted">
      {truncateAddress(nft.creator)}
      {nft.blockTimestamp ? `, ${formatDate(nft.blockTimestamp)}` : ""}
    </p>
    {nft.description && (
      <p className="line-clamp-3 md:line-clamp-4">{nft.description}</p>
    )}
    <p className="text-muted">
      {nft.art.animated ? "Animated GIF" : "Still picture"},{" "}
      {formatCopies(nft.supply)}
    </p>
    {children}
  </div>
);
