import Link from "next/link";
import { NFT } from "@/types";
import { Art } from "./Art";

interface WorkCardProps {
  nft: NFT;
  href: string;
  /** Such as "250 copies". */
  copies: string;
  sizes: string;
  /** One tall picture per screen that glides as it passes, for the home page. */
  tall?: boolean;
  eager?: boolean;
}

export const WorkCard: React.FC<WorkCardProps> = ({
  nft,
  href,
  copies,
  sizes,
  tall = false,
  eager,
}) => (
  // `clip`, not `hidden`: a hidden overflow would be what the glide measures.
  <li className="break-inside-avoid overflow-clip rounded-card bg-surface">
    <Link
      href={href}
      className="group block rounded-card focus-visible:-outline-offset-3"
    >
      <span className="block overflow-clip">
        <Art
          nft={nft}
          sizes={sizes}
          eager={eager}
          className={
            tall
              ? "glide aspect-square object-cover md:aspect-auto md:h-[min(100svh-150px,62vw)]"
              : "h-auto"
          }
        />
      </span>
      <span
        className={`flex justify-between gap-x-3 gap-y-0.5 px-4 py-3.5 ${tall ? "" : "flex-col"}`}
      >
        <b className="font-semibold wrap-anywhere underline-offset-3 group-hover:underline">
          {nft.name}
        </b>
        <span className="text-[15px] whitespace-nowrap text-muted">
          {copies}
        </span>
      </span>
    </Link>
  </li>
);
