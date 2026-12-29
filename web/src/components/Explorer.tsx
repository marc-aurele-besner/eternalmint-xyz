"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { nftRoute } from "@/constants/routes";
import { fill } from "@/i18n/createI18n";
import { useI18n } from "@/i18n/I18nProvider";
import { NFT } from "@/types";
import { Notice } from "./Notice";
import { Segments } from "./Preferences";
import { WorkCard } from "./WorkCard";

const KINDS = ["all", "still", "animated"] as const;
type Kind = (typeof KINDS)[number];

const SORTS = ["newest", "oldest", "rarest", "name"] as const;
type Sort = (typeof SORTS)[number];

const matches = (nft: NFT, words: string[]) => {
  const text =
    `${nft.name} ${nft.description} ${nft.creator} ${nft.tokenId}`.toLowerCase();
  return words.every((word) => text.includes(word));
};

/** Every NFT, with search, a kind filter and sorting. `nfts` come newest first. */
export const Explorer: React.FC<{ nfts: NFT[] }> = ({ nfts }) => {
  const { t, path, copies, count } = useI18n();
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState<Kind>("all");
  const [sort, setSort] = useState<Sort>("newest");
  const query = useDeferredValue(search);

  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const list = nfts.filter(
      (nft) =>
        (kind === "all" || nft.art.animated === (kind === "animated")) &&
        matches(nft, words),
    );
    if (sort === "oldest") return list.reverse();
    if (sort === "rarest") return list.sort((a, b) => a.supply - b.supply);
    if (sort === "name") {
      return list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [nfts, query, kind, sort]);

  return (
    <div className="grid items-start gap-gutter md:grid-cols-[250px_minmax(0,1fr)]">
      <search className="grid gap-4.5 md:sticky md:top-[calc(var(--header)+20px)]">
        <p role="status" className="text-muted">
          {count(shown.length)}
        </p>
        <label className="grid gap-1.5 font-[650]">
          {t.tools.search}
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t.tools.placeholder}
            autoComplete="off"
            className="field font-normal"
          />
        </label>
        <Segments
          id="kind"
          label={t.tools.kind}
          value={kind}
          options={KINDS.map((value) => ({ value, text: t.tools[value] }))}
          onChange={(value) => setKind(value as Kind)}
          className="border-muted md:[&>button]:px-2 md:[&>button]:text-sm"
        />
        <label className="grid gap-1.5 font-[650]">
          {t.tools.sort}
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
            className="field font-normal"
          >
            {SORTS.map((value) => (
              <option key={value} value={value}>
                {t.tools[value]}
              </option>
            ))}
          </select>
        </label>
      </search>
      {shown.length ? (
        <ul className="columns-2 gap-x-3 lg:columns-3 md:gap-x-4.5 [&>li]:mb-3 md:[&>li]:mb-4.5">
          {shown.map((nft, i) => (
            <WorkCard
              key={nft.tokenId}
              nft={nft}
              href={path(nftRoute(nft.tokenId))}
              copies={copies(nft.supply)}
              sizes="(width < 48rem) 46vw, (width < 64rem) 32vw, 270px"
              eager={i < 2}
            />
          ))}
        </ul>
      ) : (
        <Notice
          title={t.tools.none}
          actions={
            <button
              type="button"
              className="btn"
              onClick={() => {
                setSearch("");
                setKind("all");
              }}
            >
              {t.tools.clear}
            </button>
          }
        >
          {query.trim()
            ? fill(t.tools.noneFor, { query: query.trim() })
            : t.tools.noneFilter}
        </Notice>
      )}
    </div>
  );
};
