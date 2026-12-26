"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { nftRoute, Routes } from "@/constants/routes";
import { NFT } from "@/types";
import { Art } from "./Art";
import { Plaque } from "./Plaque";

interface GalleryWalkProps {
  nfts: NFT[];
  /** True when the list could not be read, as opposed to being empty. */
  unavailable?: boolean;
}

const ENTRANCE_WALL = "#1b1430";
const YOUR_WALL = "#3b1146";

/**
 * The home page's wall. Scrolling down walks along it: the track slides
 * sideways, and the wall takes the colour of each work as it comes up.
 *
 * This only measures and writes `--p` and `--dist`; globals.css does the moving.
 */
export const GalleryWalk: React.FC<GalleryWalkProps> = ({
  nfts,
  unavailable = false,
}) => {
  const walkRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState("Scroll to walk in");

  useEffect(() => {
    const walk = walkRef.current!;
    const pin = pinRef.current!;
    const track = trackRef.current!;
    let frame = 0;

    const update = () => {
      frame = 0;
      const length = walk.offsetHeight - pin.offsetHeight;
      const passed = -walk.getBoundingClientRect().top;
      const p = length > 0 ? Math.min(1, Math.max(0, passed / length)) : 0;
      walk.style.setProperty("--p", p.toFixed(4));

      const reach = window.innerWidth * 0.6;
      const works = [...track.querySelectorAll("[data-work]")];
      const seen = works.filter(
        (work) => work.getBoundingClientRect().left < reach,
      ).length;
      setPlace(
        p > 0.97
          ? "The next one is yours"
          : seen
            ? `${seen} of ${works.length}`
            : "Scroll to walk in",
      );
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    const measure = () => {
      const distance = Math.max(0, track.scrollWidth - pin.clientWidth);
      walk.style.setProperty("--dist", `${distance}px`);
      schedule();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(track);
    observer.observe(pin);
    window.addEventListener("scroll", schedule, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  /** Tabbing to a work that is off to the side walks to it. */
  const bringIntoView = (event: React.FocusEvent) => {
    const item = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-stop]",
    );
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!item || reduced || !event.target.matches(":focus-visible")) return;
    const pin = pinRef.current!;
    pin.scrollLeft = 0;
    const centre = item.offsetLeft + item.offsetWidth / 2 - pin.clientWidth / 2;
    window.scrollTo({ top: walkRef.current!.offsetTop + Math.max(0, centre) });
  };

  const walls = [ENTRANCE_WALL, ...nfts.map((n) => n.art.wall), YOUR_WALL];
  const keyframes = walls
    .map(
      (wall, i) =>
        `${((i / (walls.length - 1)) * 100).toFixed(2)}%{background-color:${wall}}`,
    )
    .join("");

  return (
    <section
      ref={walkRef}
      aria-label="Gallery wall"
      className="walk on-wall"
      // A guess until the real width is measured, so the page barely shifts.
      style={{ "--dist": `${(nfts.length + 1) * 62}vw` } as React.CSSProperties}
    >
      <style>{`@keyframes gallery-walls{${keyframes}}`}</style>
      <div ref={pinRef} className="walk-pin">
        <div className="walk-floor" aria-hidden="true" />
        <div ref={trackRef} className="walk-track" onFocus={bringIntoView}>
          <div data-stop className="walk-door grid gap-6">
            <h1>
              Mint once,
              <br /> own forever
            </h1>
            <p className="max-w-[44ch] text-[clamp(17px,1.7vw,23px)]">
              A gallery with no building. Every work here, with its name and its
              story, is kept by the Autonomys network.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href={Routes.CREATE} className="btn btn-mint min-h-14 text-lg">
                Add your work
              </Link>
              <Link href={Routes.BROWSE} className="btn min-h-14 text-lg">
                See them all
              </Link>
            </div>
          </div>

          {nfts.map((nft, i) => (
            <article key={nft.tokenId} data-stop data-work className="work">
              <Link
                href={nftRoute(nft.tokenId)}
                className="work-frame block bg-[#17151a] shadow-hung"
                style={
                  {
                    "--ratio": nft.art.width / nft.art.height,
                  } as React.CSSProperties
                }
              >
                <Art
                  nft={nft}
                  sizes="(width < 52rem) 74vw, 60vh"
                  className="h-full object-cover"
                  eager={i === 0}
                />
              </Link>
              <Plaque nft={nft} />
            </article>
          ))}

          {nfts.length === 0 && (
            <div data-stop className="grid w-[min(90vw,560px)] gap-3">
              <h2 className="text-4xl">
                {unavailable
                  ? "The works are out of reach right now"
                  : "The wall is still bare"}
              </h2>
              <p>
                {unavailable
                  ? "Neither our index nor the network answered. The works themselves are safe: only our list of them is missing. Please try again in a few minutes."
                  : "Nothing has been minted yet. The first work goes up here."}
              </p>
            </div>
          )}

          <article data-stop className="work">
            <Link
              href={Routes.CREATE}
              className="work-frame grid place-items-center border-3 border-dashed border-current p-4 text-center font-display text-[clamp(20px,2vw,28px)] leading-tight font-bold hover:bg-white/10"
              style={{ "--ratio": 1 } as React.CSSProperties}
            >
              Your work goes here
            </Link>
            <div className="plaque paper grid w-[230px] gap-2 px-[18px] py-4 text-sm">
              <h2 className="text-[19px]">Untitled</h2>
              <p className="text-muted">You, today</p>
              <p>
                Pick a picture and give it a name. It takes four short questions
                and one wallet.
              </p>
            </div>
          </article>
        </div>

        <div className="absolute inset-x-0 bottom-[4.5%] flex items-center justify-between gap-4 px-[clamp(16px,5vw,80px)] font-bold motion-reduce:hidden">
          <p aria-hidden="true">{place}</p>
          <a href="#before-you-mint" className="py-2 underline underline-offset-4">
            Skip the walk
          </a>
        </div>
      </div>
    </section>
  );
};
