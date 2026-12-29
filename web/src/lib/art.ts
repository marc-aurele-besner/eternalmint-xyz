import "server-only";
import { unstable_cache } from "next/cache";
import sharp from "sharp";
import { APP_CONFIG } from "@/config/app";
import { ArtInfo } from "@/types";
import { ART_WIDTHS } from "./cid";
import { DEFAULT_WALL, wallColor } from "./color";
import { readFile } from "./storage";

export const DEFAULT_ART: ArtInfo = {
  width: 1,
  height: 1,
  animated: false,
  wall: DEFAULT_WALL,
};

// The first frame sits at the start of a GIF. Reading 2 MB instead of the
// whole file (often 20 MB) is what makes a wall of them affordable.
const GIF_BYTES = 2 * 1024 * 1024;
const MAX_BYTES = (APP_CONFIG.storage.maxImageSizeMB + 5) * 1024 * 1024;
const FORMATS = ["jpeg", "png", "gif", "webp"];

const isGif = (chunk: Uint8Array) =>
  Buffer.from(chunk.subarray(0, 4)).toString("latin1") === "GIF8";

const readStart = async (res: Response): Promise<Buffer> => {
  if (!res.body) throw new Error("Empty file");

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  let limit = MAX_BYTES;
  while (size < limit) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(chunks);
    if (!chunks.length && isGif(value)) limit = GIF_BYTES;
    chunks.push(value);
    size += value.length;
  }
  await reader.cancel();
  if (limit === MAX_BYTES) throw new Error("File is too large");
  return Buffer.concat(chunks);
};

type Master = {
  /** First frame as WebP, base64 so it fits the data cache. */
  still: string;
  width: number;
  height: number;
  animated: boolean;
};

/**
 * The gateway can take many seconds, so each picture is fetched from it once.
 * Listing the tokens fills this, which means the stills a page asks for are
 * ready before anyone sees it. A CID never changes, so it never expires.
 */
const cachedMaster = unstable_cache(
  async (cid: string): Promise<Master> => {
    // `failOn: none` lets a GIF that was cut short still decode its first frame.
    const image = sharp(await readFile(cid, readStart), { failOn: "none", pages: 1 });
    const metadata = await image.metadata();
    if (!FORMATS.includes(metadata.format)) {
      throw new Error(`Unsupported picture format: ${metadata.format}`);
    }
    const still = await image
      .rotate()
      .resize({ width: Math.max(...ART_WIDTHS), withoutEnlargement: true })
      .webp({ quality: 88 })
      .toBuffer();
    const { width, height } = metadata.autoOrient;
    return {
      still: still.toString("base64"),
      width,
      height,
      animated: (metadata.pages ?? 1) > 1,
    };
  },
  ["art-master"],
);

// Pages rendering side by side ask for the same picture; they share one read.
const reading = new Map<string, Promise<Master>>();
const readMaster = (cid: string): Promise<Master> => {
  let master = reading.get(cid);
  if (!master) {
    master = cachedMaster(cid).finally(() => reading.delete(cid));
    reading.set(cid, master);
  }
  return master;
};

/** First frame of a stored picture, resized, as WebP. */
export const renderStill = async (cid: string, width: number) => {
  const { still } = await readMaster(cid);
  return sharp(Buffer.from(still, "base64"))
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
};

export const describeArt = async (cid: string): Promise<ArtInfo> => {
  const { still, width, height, animated } = await readMaster(cid);
  const image = sharp(Buffer.from(still, "base64"));
  const small = await image.resize({ width: 160 }).png().toBuffer();
  const flat = await sharp(small).flatten({ background: "#ffffff" }).toBuffer();
  const [{ dominant }, { isOpaque }, preview] = await Promise.all([
    sharp(flat).stats(),
    sharp(small).stats(),
    sharp(small).resize({ width: 16 }).webp({ quality: 40 }).toBuffer(),
  ]);
  return {
    width,
    height,
    animated,
    wall: wallColor(dominant.r, dominant.g, dominant.b),
    // It stays behind the picture, so it would show through a clear one.
    preview: isOpaque
      ? `data:image/webp;base64,${preview.toString("base64")}`
      : undefined,
  };
};
