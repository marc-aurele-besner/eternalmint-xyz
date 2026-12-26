"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { nftRoute } from "@/constants/routes";
import { NFT } from "@/types";
import { Art } from "./Art";
import { Notice } from "./Notice";
import { Plaque } from "./Plaque";

const KINDS = { all: "All", still: "Still", animated: "Animated" } as const;
type Kind = keyof typeof KINDS;

const SORTS = {
  newest: "Newest first",
  oldest: "Oldest first",
  rarest: "Fewest copies",
  name: "Name",
} as const;
type Sort = keyof typeof SORTS;

const matches = (nft: NFT, words: string[]) => {
  const text =
    `${nft.name} ${nft.description} ${nft.creator} ${nft.tokenId}`.toLowerCase();
  return words.every((word) => text.includes(word));
};

/** The hanging itself: works in columns, each with its label. */
export const Salon: React.FC<{
  nfts: NFT[];
  renderExtra?: (nft: NFT) => React.ReactNode;
}> = ({ nfts, renderExtra }) => (
  <ul className="gap-x-10 sm:columns-2 lg:columns-3">
    {nfts.map((nft, i) => (
      <li
        key={nft.tokenId}
        className="rise grid break-inside-avoid gap-3.5 pb-14 sm:[&:nth-child(3n+2)>a]:mx-[14%] sm:[&:nth-child(4n)>a]:ml-[8%]"
      >
        <Link
          href={nftRoute(nft.tokenId)}
          className="block bg-[#17151a] shadow-hung"
        >
          <Art
            nft={nft}
            sizes="(width < 40rem) 90vw, (width < 64rem) 45vw, 30vw"
            eager={i === 0}
          />
        </Link>
        <Plaque nft={nft} className="w-full max-w-[250px]">
          {renderExtra?.(nft)}
        </Plaque>
      </li>
    ))}
  </ul>
);

/** Every work, with search, a kind filter and sorting. `nfts` come newest first. */
export const Gallery: React.FC<{ nfts: NFT[] }> = ({ nfts }) => {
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
    <>
      <search className="grid grid-cols-2 items-end gap-x-4 gap-y-3 lg:grid-cols-[minmax(200px,1fr)_auto_190px_auto]">
        <label className="col-span-2 grid gap-1.5 font-semibold lg:col-span-1">
          Search
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name, creator or token ID"
            autoComplete="off"
            className="field font-normal"
          />
        </label>
        <div
          role="group"
          aria-label="Kind"
          className="col-span-2 flex border border-muted lg:col-span-1"
        >
          {(Object.keys(KINDS) as Kind[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={kind === key}
              onClick={() => setKind(key)}
              className="min-h-[46px] flex-1 px-3.5 font-semibold aria-pressed:bg-foreground aria-pressed:text-background"
            >
              {KINDS[key]}
            </button>
          ))}
        </div>
        <label className="grid gap-1.5 font-semibold">
          Sort
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
            className="field font-normal"
          >
            {(Object.keys(SORTS) as Sort[]).map((key) => (
              <option key={key} value={key}>
                {SORTS[key]}
              </option>
            ))}
          </select>
        </label>
        <p role="status" className="pb-3 text-right text-muted">
          {shown.length} {shown.length === 1 ? "work" : "works"}
        </p>
      </search>
      {shown.length ? (
        <Salon nfts={shown} />
      ) : (
        <Notice
          title="Nothing matches"
          actions={
            <button
              type="button"
              className="btn"
              onClick={() => {
                setSearch("");
                setKind("all");
              }}
            >
              Clear search
            </button>
          }
        >
          No work fits {query.trim() ? `“${query.trim()}”` : "that filter"}.
        </Notice>
      )}
    </>
  );
};
