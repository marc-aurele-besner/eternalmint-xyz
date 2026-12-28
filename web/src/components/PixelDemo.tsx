"use client";

import { useState } from "react";
import { sha256 } from "viem";
import { useI18n } from "@/i18n/I18nProvider";

const SIZE = 12;
const HOURGLASS = [
  "............",
  ".##########.",
  ".#........#.",
  "..#......#..",
  "...#.##.#...",
  "....####....",
  "....#..#....",
  "...#....#...",
  "..#..##..#..",
  ".#.######.#.",
  ".##########.",
  "............",
]
  .join("")
  .split("")
  .map((pixel) => pixel === "#");

/** Pixels whose change is easy to spot. */
const CANDIDATES = [66, 29, 113, 52, 90];
const ALPHABET = "abcdefghijklmnopqrstuvwxyz234567";

/** The hash a CID is made of, in the letters a CID is written with. */
const addressOf = (pixels: boolean[]): string => {
  const hash = sha256(Uint8Array.from(pixels, Number), "bytes");
  const bits = Array.from(hash, (byte) =>
    byte.toString(2).padStart(8, "0"),
  ).join("");
  return (bits.match(/.{1,5}/g) ?? [])
    .map((five) => ALPHABET[parseInt(five.padEnd(5, "0"), 2)])
    .join("");
};

const ORIGINAL = addressOf(HOURGLASS);

/** Shows that an address depends on every single pixel. */
export const PixelDemo: React.FC = () => {
  const t = useI18n().t.demo;
  const [changed, setChanged] = useState<number | null>(null);

  const pixels = HOURGLASS.map((on, i) => (i === changed ? !on : on));
  const address = changed === null ? ORIGINAL : addressOf(pixels);

  return (
    <div className="grid items-center gap-[clamp(24px,6vw,88px)] rounded-card bg-surface p-[clamp(20px,4vw,56px)] md:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        shapeRendering="crispEdges"
        role="img"
        aria-label={t.picture}
        className="w-full rounded-card bg-background fill-foreground max-md:max-w-[220px]"
      >
        {pixels.map((on, i) =>
          on || i === changed ? (
            <rect
              key={i}
              x={i % SIZE}
              y={Math.floor(i / SIZE)}
              width="1"
              height="1"
              className={i === changed ? "fill-[#e5484d]" : undefined}
            />
          ) : null,
        )}
      </svg>
      <div className="grid justify-items-start gap-3">
        <h2>{t.title}</h2>
        <p>{t.text}</p>
        <p className="font-[650]">{t.address}</p>
        <p className="min-h-[3.1em] font-mono text-[17px] wrap-anywhere text-muted">
          {[...address].map((letter, i) =>
            letter === ORIGINAL[i] ? (
              letter
            ) : (
              <b
                key={i}
                className="font-medium text-foreground underline decoration-[#e5484d] underline-offset-4"
              >
                {letter}
              </b>
            ),
          )}
        </p>
        <p role="status">{changed === null ? t.original : t.changed}</p>
        <button
          type="button"
          className="btn btn-main"
          onClick={() =>
            setChanged(
              changed === null
                ? CANDIDATES[Math.floor(Math.random() * CANDIDATES.length)]
                : null,
            )
          }
        >
          {changed === null ? t.change : t.restore}
        </button>
        <p className="text-sm text-muted">{t.note}</p>
      </div>
    </div>
  );
};
