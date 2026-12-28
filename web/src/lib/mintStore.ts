"use client";

import { sendGAEvent } from "@next/third-parties/google";
import { useSyncExternalStore } from "react";
import { isValidUrl } from "@/config/app";
import type { UiMessages } from "@/i18n/en";
import { MintFailure, MintResult, MintStage } from "@/types";
import { MintError, mintNft } from "./mint";

export interface Draft {
  name: string;
  description: string;
  supply: string;
  link: string;
}

export interface Picture {
  file: File;
  url: string;
}

type ErrorCode = keyof UiMessages["form"]["errors"];

interface MintState {
  draft: Draft;
  picture: Picture | null;
  errors: Partial<Record<keyof Draft | "picture", ErrorCode>>;
  /** Set while a mint is under way. */
  stage: MintStage | null;
  failure: MintFailure | null;
  /** What was just minted, until the visitor moves on. */
  created: {
    name: string;
    supply: number;
    picture: Picture;
    result: MintResult;
  } | null;
}

const EMPTY: MintState = {
  draft: { name: "", description: "", supply: "1", link: "" },
  picture: null,
  errors: {},
  stage: null,
  failure: null,
  created: null,
};

/*
 * This lives outside React on purpose. The form is on two pages and changing
 * language redraws both, and neither may lose a draft or a mint under way.
 */
let state = EMPTY;
const listeners = new Set<() => void>();

const update = (patch: Partial<MintState>) => {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const useMint = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => EMPTY,
  );

const findErrors = ({ draft, picture }: MintState): MintState["errors"] => {
  const errors: MintState["errors"] = {};
  const supply = Number(draft.supply);
  if (!picture) errors.picture = "picture";
  if (!draft.name.trim()) errors.name = "name";
  if (!Number.isSafeInteger(supply) || supply < 1) errors.supply = "supply";
  if (draft.link.trim() && !isValidUrl(draft.link)) errors.link = "link";
  return errors;
};

export const changeField = (name: keyof Draft, value: string) =>
  update({
    draft: { ...state.draft, [name]: value },
    errors: { ...state.errors, [name]: undefined },
  });

export const changePicture = (file: File) => {
  if (state.picture) URL.revokeObjectURL(state.picture.url);
  update({
    picture: { file, url: URL.createObjectURL(file) },
    errors: { ...state.errors, picture: undefined },
  });
  sendGAEvent("event", "mint_image_selected", { value: file.name });
};

/** Says why a file was turned away. An unreadable one is also let go. */
export const refusePicture = (error: ErrorCode) =>
  update({
    picture: error === "unreadable" ? null : state.picture,
    errors: { ...state.errors, picture: error },
  });

/** Checks every answer. True when there is nothing left to correct. */
export const checkDraft = (): boolean => {
  const errors = findErrors(state);
  update({ errors, failure: null });
  return Object.keys(errors).length === 0;
};

export const startMint = async (creator: string) => {
  const { draft, picture } = state;
  if (!picture || state.stage) return;

  const name = draft.name.trim();
  const supply = Number(draft.supply);
  sendGAEvent("event", "mint_started", { value: name });
  update({ stage: "picture", failure: null });
  try {
    const result = await mintNft(
      {
        name,
        description: draft.description.trim(),
        supply,
        externalLink: draft.link.trim(),
        media: picture.file,
        creator,
      },
      (stage) => update({ stage }),
    );
    sendGAEvent("event", "minted", { value: result.txHash });
    update({ ...EMPTY, created: { name, supply, picture, result } });
  } catch (error) {
    console.error("Error during NFT creation:", error);
    update({
      stage: null,
      failure: error instanceof MintError ? error.failure : "unfinished",
    });
  }
};

/** Leaves the "it is created" view, back to an empty form. */
export const finishMint = () => {
  if (state.created) URL.revokeObjectURL(state.created.picture.url);
  update({ created: null });
};
