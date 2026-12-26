import { MintResult, MintStage, MintUpdate } from "@/types";

export interface MintRequest {
  name: string;
  description: string;
  supply: number;
  externalLink: string;
  media: File;
  creator: string;
}

/**
 * Sends a mint to `/api/mint` and reports each stage as the server reaches it.
 * Throws an Error whose message can be shown to the visitor.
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
  if (response.status === 413) {
    throw new Error("The picture is too large for our server.");
  }
  if (response.status === 400) {
    const { message } = (await response.json()) as { message: string };
    throw new Error(`${message}.`.replace(/\.\.$/, "."));
  }
  if (!response.ok || !response.body) {
    throw new Error("The mint did not finish.");
  }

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
      if ("error" in update) throw new Error(`${update.error}.`);
      onStage(update.stage);
    }
  }
  throw new Error("The connection dropped before the mint finished.");
};
