import "server-only";
import { getGatewayUrl } from "@/config/app";
import { Metadata } from "@/types";
import { isCid } from "./cid";

const TIMEOUT_MS = 20_000;
const ATTEMPTS = 4;
/** No new attempt starts after this, so a page render still ends in time. */
const RETRY_WINDOW_MS = 25_000;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Reads a stored file by CID. The public gateway comes first because it needs
 * no key; our own proxy is the fallback for a file uploaded moments ago.
 *
 * The gateway turns requests away when several arrive at once, and one refusal
 * would leave a work without its name or picture until the next refresh. So
 * the whole read, body included, is tried a few times.
 */
export const readFile = async <T>(
  cid: string,
  read: (res: Response) => Promise<T>,
): Promise<T> => {
  if (!isCid(cid)) throw new Error(`Not a CID: ${cid}`);

  const host = process.env.NEXT_PUBLIC_HOST;
  const network = process.env.NEXT_PUBLIC_NETWORK;
  const urls = [getGatewayUrl(cid)];
  if (host && network) urls.push(`${host}/api/cid/${network}/${cid}`);

  const started = Date.now();
  let failure: unknown;
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    if (attempt > 0) {
      if (Date.now() - started > RETRY_WINDOW_MS) break;
      await wait(400 * attempt + Math.random() * 400);
    }
    for (const url of urls) {
      try {
        const res = await fetch(url, {
          cache: "no-store",
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (res.ok) return await read(res);
        failure = new Error(`${url} answered ${res.status}`);
      } catch (error) {
        failure = error;
      }
    }
  }
  throw failure;
};

export const readMetadata = (cid: string): Promise<Partial<Metadata>> =>
  readFile(cid, (res) => res.json());
