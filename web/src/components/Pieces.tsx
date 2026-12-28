import { artUrl } from "@/lib/cid";

/**
 * A picture cut into sixteen, the way the network keeps it. The pieces drift
 * apart and come back together as the page scrolls.
 */
export const Pieces: React.FC<{ cid: string }> = ({ cid }) => (
  <div aria-hidden="true" className="p-[4%]">
    <div className="pieces">
      {Array.from({ length: 16 }, (_, i) => (
        <i
          key={i}
          style={{
            backgroundImage: `url(${artUrl(cid, 640)})`,
            backgroundPosition: `${((i % 4) * 100) / 3}% ${(Math.floor(i / 4) * 100) / 3}%`,
          }}
        />
      ))}
    </div>
  </div>
);
