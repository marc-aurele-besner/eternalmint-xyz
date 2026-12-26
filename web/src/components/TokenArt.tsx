"use client";

import { useState } from "react";
import { getGatewayUrl } from "@/config/app";
import { NFT } from "@/types";
import { Art } from "./Art";

/**
 * The work on its own page. An animated original can weigh 20 MB, so the still
 * comes first and the animation loads only when someone asks for it.
 */
export const TokenArt: React.FC<{ nft: NFT }> = ({ nft }) => {
  const [state, setState] = useState<"still" | "loading" | "playing" | "failed">(
    "still",
  );
  const ratio = nft.art.width / nft.art.height;
  const wanted = state === "loading" || state === "playing";

  return (
    <div className="grid justify-items-center gap-4">
      <div
        className="hang relative w-full bg-[#17151a] shadow-hung"
        style={{ maxWidth: `min(100%, ${(74 * ratio).toFixed(1)}svh)` }}
      >
        <Art nft={nft} sizes="(width < 64rem) 92vw, 55vw" eager />
        {wanted && nft.imageCid && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={getGatewayUrl(nft.imageCid)}
            alt=""
            onLoad={() => setState("playing")}
            onError={() => setState("failed")}
            className={`absolute inset-0 size-full ${state === "playing" ? "" : "invisible"}`}
          />
        )}
      </div>
      {nft.art.animated && (
        <button
          type="button"
          onClick={() => setState(wanted ? "still" : "loading")}
          className="btn"
        >
          <span role="status">
            {state === "loading"
              ? "Loading the animation, this can take a minute…"
              : state === "playing"
                ? "Stop the animation"
                : state === "failed"
                  ? "It did not load. Try again"
                  : "Play the animation"}
          </span>
        </button>
      )}
    </div>
  );
};
