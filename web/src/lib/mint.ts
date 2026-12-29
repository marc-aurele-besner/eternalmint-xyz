import { MintFailure, MintResult, MintStage, MintUpdate } from "@/types";

export interface MintRequest {
  name: string;
  description: string;
  supply: number;
  externalLink: string;
  media: File;
  creator: string;
}

/** Says what went wrong as a code, so the page can word it in any language. */
export class MintError extends Error {
  constructor(
    readonly failure: MintFailure,
    detail: string = failure,
  ) {
    super(detail);
  }
}

/**
 * Sends a mint to `/api/mint` and reports each stage as the server reaches it.
 * Throws a `MintError` when the server says no or stops answering.
 */
export const mintNft = async (
  request: MintRequest,
  onStage: (stage: MintStage) => void,
): Promise<MintResult> => {
  const body = new FormData();
  for (const [key, value] of Object.entries(request)) {
    body.append(key, value instanceof File ? value : String(value));
  }

  const response = await fetch("/api/mint", { method: "POST", body });
  if (response.status === 413) throw new MintError("tooLarge");
  if (response.status === 400) {
    const { message } = (await response.json()) as { message: string };
    throw new MintError("refused", message);
  }
  if (!response.ok || !response.body) throw new MintError("unfinished");

  const reader = response.body
    .pipeThrough(new TextDecoderStream())
    .getReader();
  let pending = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    const lines = (pending + value).split("\n");
    pending = lines.pop() ?? "";
    for (const line of lines.filter(Boolean)) {
      const update = JSON.parse(line) as MintUpdate;
      if ("result" in update) return update.result;
      if ("error" in update) throw new MintError("unfinished", update.error);
      onStage(update.stage);
    }
  }
  throw new MintError("unfinished", "The connection dropped");
};
