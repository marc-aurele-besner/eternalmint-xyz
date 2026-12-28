"use client";

import { useState } from "react";
import { getGatewayUrl } from "@/config/app";
import { useI18n } from "@/i18n/I18nProvider";
import { NFT } from "@/types";
import { Art } from "./Art";

/**
 * The picture on its own page. An animated original can weigh 20 MB, so the
 * still comes first and the animation loads only when someone asks for it.
 */
export const TokenArt: React.FC<{ nft: NFT }> = ({ nft }) => {
  const t = useI18n().t.art;
  const [state, setState] = useState<"play" | "loading" | "stop" | "failed">(
    "play",
  );
  const ratio = nft.art.width / nft.art.height;
  const wanted = state === "loading" || state === "stop";

  return (
    <div className="grid justify-items-center gap-4 bg-surface px-gutter py-6">
      <div
        className="relative w-full overflow-clip rounded-lg"
        style={{ maxWidth: `min(100%, ${(68 * ratio).toFixed(1)}svh)` }}
      >
        <Art
          nft={nft}
          sizes={`min(92vw, ${(68 * ratio).toFixed(1)}vh)`}
          eager
          className="h-auto"
        />
        {wanted && nft.imageCid && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={getGatewayUrl(nft.imageCid)}
            alt=""
            onLoad={() => setState("stop")}
            onError={() => setState("failed")}
            className={`absolute inset-0 size-full ${state === "stop" ? "" : "invisible"}`}
          />
        )}
      </div>
      {nft.art.animated && (
        <button
          type="button"
          onClick={() => setState(wanted ? "play" : "loading")}
          className="btn whitespace-normal"
        >
          <span role="status">{t[state]}</span>
        </button>
      )}
    </div>
  );
};
