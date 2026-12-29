"use client";

import { sendGAEvent } from "@next/third-parties/google";
import { useConnectModal } from "@rainbow-me/rainbowkit";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { FileRejection, useDropzone } from "react-dropzone";
import { useAccount } from "wagmi";

import {
  APP_CONFIG,
  getGatewayUrl,
  getImageSizeErrorMessage,
  getImageTypeErrorMessage,
  getTransactionUrl,
  isValidUrl,
} from "@/config/app";
import { nftRoute, Routes } from "@/constants/routes";
import { DEFAULT_WALL } from "@/lib/color";
import { mintNft } from "@/lib/mint";
import { MintResult, MintStage } from "@/types";
import {
  formatCopies,
  truncate,
  truncateAddress,
  truncateCid,
} from "@/utils/format";
import { wallFromImage } from "@/utils/wallFromImage";
import { ExternalLink, Facts } from "./Facts";

const STEPS = ["Picture", "Name", "Copies", "Check"] as const;
const LAST_STEP = STEPS.length - 1;

const STAGES: { stage: MintStage; text: string }[] = [
  { stage: "picture", text: "Storing your picture" },
  { stage: "metadata", text: "Storing its label" },
  { stage: "token", text: "Minting the token" },
];

type Draft = {
  name: string;
  description: string;
  supply: string;
  externalLink: string;
};
type Picture = { file: File; url: string };
type Errors = Partial<Record<keyof Draft | "picture", string>>;

const EMPTY_DRAFT: Draft = {
  name: "",
  description: "",
  supply: "1",
  externalLink: "",
};

/** What is wrong with the answers given at one step. */
const checkStep = (
  step: number,
  draft: Draft,
  picture: Picture | null,
): Errors => {
  const errors: Errors = {};
  if (step === 0 && !picture) errors.picture = "Choose a picture first.";
  if (step === 1 && !draft.name.trim()) errors.name = "Give it a name.";
  if (step === 2) {
    const supply = Number(draft.supply);
    if (!Number.isSafeInteger(supply) || supply < 1) {
      errors.supply = "Enter a whole number, 1 or more.";
    }
    if (draft.externalLink.trim() && !isValidUrl(draft.externalLink)) {
      errors.externalLink = "Enter a full address that starts with https://";
    }
  }
  return errors;
};

interface QuestionProps {
  name: keyof Draft;
  label: string;
  hint?: string;
  error?: string;
  value: string;
  onChange: (name: keyof Draft, value: string) => void;
  multiline?: boolean;
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
}

const Question: React.FC<QuestionProps> = ({
  name,
  label,
  hint,
  error,
  value,
  onChange,
  multiline = false,
  inputProps,
}) => {
  const id = useId();
  const shared = {
    id,
    name,
    value,
    autoComplete: "off",
    "aria-invalid": !!error,
    "aria-describedby": `${id}-hint`,
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => onChange(name, event.target.value),
  };
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {multiline ? (
        <textarea rows={4} {...shared} className="field resize-y" />
      ) : (
        <input {...inputProps} {...shared} className="field" />
      )}
      <p
        id={`${id}-hint`}
        className={`text-sm empty:hidden ${error ? "font-semibold text-danger" : "text-muted"}`}
      >
        {error ?? hint}
      </p>
    </div>
  );
};

/**
 * Minting, one question at a time. The work hangs on the wall from the first
 * step, the wall takes its colour, and its label fills in with each answer.
 */
export const MintStudio: React.FC = () => {
  const { address } = useAccount();
  const { openConnectModal } = useConnectModal();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [picture, setPicture] = useState<Picture | null>(null);
  const [wall, setWall] = useState(DEFAULT_WALL);
  const [errors, setErrors] = useState<Errors>({});
  const [stage, setStage] = useState<MintStage | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [result, setResult] = useState<MintResult | null>(null);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const isMinting = stage !== null;

  // Each step replaces the last, so take the reader to the new question.
  const view = result ? "done" : step;
  const previousView = useRef(view);
  useEffect(() => {
    if (previousView.current === view) return;
    previousView.current = view;
    headingRef.current?.focus();
  }, [view]);

  const pictureUrl = picture?.url;
  useEffect(() => {
    if (!pictureUrl) return;
    return () => URL.revokeObjectURL(pictureUrl);
  }, [pictureUrl]);

  const onDrop = useCallback((accepted: File[], rejected: FileRejection[]) => {
    if (rejected.length > 0) {
      const { code } = rejected[0].errors[0];
      setErrors({
        picture:
          code === "file-too-large"
            ? getImageSizeErrorMessage()
            : code === "file-invalid-type"
              ? getImageTypeErrorMessage()
              : "Choose one picture at a time.",
      });
      return;
    }
    const file = accepted[0];
    if (!file) return;
    setErrors({});
    setPicture({ file, url: URL.createObjectURL(file) });
    sendGAEvent("event", "mint_image_selected", { value: file.name });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: Object.fromEntries(
      APP_CONFIG.storage.supportedImageTypes.map((type) => [type, []]),
    ),
    maxSize: APP_CONFIG.storage.maxImageSizeMB * 1024 * 1024,
    multiple: false,
    disabled: step !== 0,
  });

  const handleChange = (name: keyof Draft, value: string) => {
    setDraft((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  const goTo = (next: number) => {
    setErrors({});
    setFailure(null);
    setStep(next);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isMinting) return;

    if (step < LAST_STEP) {
      const found = checkStep(step, draft, picture);
      if (Object.keys(found).length > 0) setErrors(found);
      else goTo(step + 1);
      return;
    }
    if (!picture) return goTo(0);
    if (!address) return openConnectModal?.();

    sendGAEvent("event", "mint_started", { value: draft.name });
    setFailure(null);
    setStage("picture");
    try {
      const minted = await mintNft(
        {
          name: draft.name.trim(),
          description: draft.description.trim(),
          supply: Number(draft.supply),
          externalLink: draft.externalLink.trim(),
          media: picture.file,
          creator: address,
        },
        setStage,
      );
      sendGAEvent("event", "minted", { value: minted.txHash });
      setResult(minted);
    } catch (error) {
      console.error("Error during NFT creation:", error);
      setFailure(
        error instanceof Error ? error.message : "The mint did not finish.",
      );
    } finally {
      setStage(null);
    }
  };

  const startAgain = () => {
    setResult(null);
    setDraft(EMPTY_DRAFT);
    setPicture(null);
    setWall(DEFAULT_WALL);
    goTo(0);
  };

  const errorId = useId();
  const supply = Number(draft.supply);
  const heading = "text-[clamp(28px,3.2vw,46px)] outline-none";

  return (
    <section
      className="on-wall relative grid min-h-svh items-center gap-x-[6vw] gap-y-10 px-[clamp(16px,6vw,100px)] pt-[110px] pb-20 transition-[background-color] duration-700 motion-reduce:transition-none lg:grid-cols-[minmax(0,1.2fr)_minmax(340px,1fr)]"
      style={{
        backgroundColor: wall,
        backgroundImage:
          "radial-gradient(70% 80% at 34% 30%, rgb(255 255 255 / 0.18), transparent 70%), linear-gradient(transparent 86%, rgb(0 0 0 / 0.4) 86%)",
      }}
    >
      <div
        className={`grid justify-items-center gap-6 ${step > 0 || result ? "max-lg:order-last" : ""}`}
      >
        {/* Beside the frame, not in it: a button must not contain an input. */}
        <input {...getInputProps()} />
        <div
          {...getRootProps({
            className: `relative grid w-full max-w-[min(100%,62svh)] place-items-center ${
              picture
                ? "hang bg-[#17151a] shadow-hung"
                : "aspect-square border-3 border-dashed border-current p-6 text-center"
            } ${step === 0 ? "cursor-pointer" : ""} ${isDragActive ? "bg-white/15 outline-3 outline-offset-4" : ""}`,
            role: step === 0 ? "button" : undefined,
            tabIndex: step === 0 ? 0 : -1,
            "aria-label":
              step === 0 && picture ? "Change the picture" : undefined,
            "aria-describedby": errors.picture ? errorId : undefined,
          })}
        >
          {picture ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={picture.url}
              src={picture.url}
              alt={`Your picture, ${picture.file.name}`}
              onLoad={(event) => setWall(wallFromImage(event.currentTarget))}
              onError={() => {
                setPicture(null);
                setStep(0);
                setErrors({
                  picture: "Your browser could not open that file. Try another.",
                });
              }}
              className="block max-h-[62svh] w-full object-contain"
            />
          ) : (
            <span className="grid justify-items-center gap-2.5">
              <span aria-hidden="true" className="text-6xl leading-none font-light">
                +
              </span>
              <b className="font-display text-[clamp(20px,2vw,28px)] leading-tight">
                {isDragActive ? "Let go to hang it" : "Choose a picture"}
              </b>
              <span>or drop one in the frame</span>
            </span>
          )}
        </div>
        <div className="paper grid w-full max-w-[300px] gap-1 px-[18px] py-4 text-sm">
          <p className="font-display text-[19px] leading-tight font-extrabold wrap-anywhere">
            {draft.name.trim() || "Untitled"}
          </p>
          <p className="text-muted">
            {address ? truncateAddress(address) : "You"}, today
          </p>
          {draft.description.trim() && (
            <p className="line-clamp-3 wrap-anywhere">{draft.description}</p>
          )}
          <p className="text-muted">
            {Number.isSafeInteger(supply) && supply > 0
              ? formatCopies(supply)
              : "Copies not set"}
          </p>
        </div>
      </div>

      {result ? (
        <div className="grid gap-5">
          <h1 ref={headingRef} tabIndex={-1} className={heading}>
            {draft.name.trim()} is on the wall
          </h1>
          <p role="status">
            {supply === 1
              ? "The only copy is in your wallet."
              : `${formatCopies(supply)} are in your wallet.`}
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href={nftRoute(result.tokenId)} className="btn btn-mint">
              See its page
            </Link>
            <button type="button" onClick={startAgain} className="btn">
              Add another
            </button>
          </div>
          <Facts
            facts={[
              {
                label: "Transaction",
                value: (
                  <ExternalLink href={getTransactionUrl(result.txHash)}>
                    {truncate(result.txHash, 10, 8)}
                  </ExternalLink>
                ),
                copy: result.txHash,
              },
              {
                label: "Image CID",
                value: (
                  <ExternalLink href={getGatewayUrl(result.cids.image)}>
                    {truncateCid(result.cids.image)}
                  </ExternalLink>
                ),
                copy: result.cids.image,
              },
              {
                label: "Metadata CID",
                value: (
                  <ExternalLink href={getGatewayUrl(result.cids.metadata)}>
                    {truncateCid(result.cids.metadata)}
                  </ExternalLink>
                ),
                copy: result.cids.metadata,
              },
            ]}
          />
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="grid gap-6">
          <ol aria-label="Steps" className="grid grid-cols-4 gap-2 text-sm">
            {STEPS.map((name, i) => (
              <li
                key={name}
                aria-current={i === step ? "step" : undefined}
                className={`border-t-4 pt-2 ${i <= step ? "border-current font-bold" : "border-white/30"}`}
              >
                {i < step && !isMinting ? (
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    className="min-h-11 underline underline-offset-4 sm:min-h-8"
                  >
                    {name}
                  </button>
                ) : (
                  <span className="inline-flex min-h-11 items-center sm:min-h-8">
                    {name}
                  </span>
                )}
              </li>
            ))}
          </ol>

          {step === 0 && (
            <>
              <h1 ref={headingRef} tabIndex={-1} className={heading}>
                Which picture?
              </h1>
              <p>
                {picture
                  ? `${picture.file.name} is in the frame. Click it to change it.`
                  : `JPEG, PNG, GIF or WebP, up to ${APP_CONFIG.storage.maxImageSizeMB} MB. Put it in the frame.`}
              </p>
              {errors.picture && (
                <p
                  id={errorId}
                  role="alert"
                  className="font-semibold text-danger"
                >
                  {errors.picture}
                </p>
              )}
            </>
          )}

          {step === 1 && (
            <>
              <h1 ref={headingRef} tabIndex={-1} className={heading}>
                What is it called?
              </h1>
              <Question
                name="name"
                label="Name"
                value={draft.name}
                error={errors.name}
                onChange={handleChange}
              />
              <Question
                name="description"
                label="About the work (optional)"
                value={draft.description}
                onChange={handleChange}
                multiline
              />
            </>
          )}

          {step === 2 && (
            <>
              <h1 ref={headingRef} tabIndex={-1} className={heading}>
                How many should exist?
              </h1>
              <Question
                name="supply"
                label="Copies"
                hint="One makes it unique. You can never add more later."
                value={draft.supply}
                error={errors.supply}
                onChange={handleChange}
                inputProps={{ type: "number", min: 1, inputMode: "numeric" }}
              />
              <Question
                name="externalLink"
                label="Link to more about it (optional)"
                value={draft.externalLink}
                error={errors.externalLink}
                onChange={handleChange}
                inputProps={{ type: "url", placeholder: "https://" }}
              />
            </>
          )}

          {step === LAST_STEP && (
            <>
              <h1 ref={headingRef} tabIndex={-1} className={heading}>
                Ready to hang it?
              </h1>
              <Facts
                facts={[
                  { label: "Name", value: draft.name.trim() },
                  { label: "About", value: draft.description.trim() || "None" },
                  { label: "Copies", value: formatCopies(supply) },
                  { label: "Link", value: draft.externalLink.trim() || "None" },
                ]}
              />
              <p className="font-semibold">
                This is permanent. You cannot edit it or take it down afterwards.
              </p>
              {isMinting && (
                <ol role="status" className="grid gap-2">
                  {STAGES.map(({ stage: key, text }, i) => {
                    const at = STAGES.findIndex((s) => s.stage === stage);
                    return (
                      <li
                        key={key}
                        className={
                          i === at
                            ? "font-bold motion-safe:animate-pulse"
                            : i > at
                              ? "text-muted"
                              : ""
                        }
                      >
                        <span aria-hidden="true" className="inline-block w-7">
                          {i < at ? "✓" : i === at ? "→" : "·"}
                        </span>
                        {text}
                        {i < at && <span className="sr-only">, done</span>}
                        {i === at && "…"}
                      </li>
                    );
                  })}
                </ol>
              )}
              {failure && (
                <p role="alert" className="border border-danger p-4">
                  <b>{failure}</b> Your picture and answers are still here. Look
                  in{" "}
                  <a
                    href={Routes.MY_NFTS}
                    target="_blank"
                    className="underline underline-offset-3"
                  >
                    your collection
                  </a>{" "}
                  first, in case it went through, then try again.
                </p>
              )}
            </>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={isMinting}
              className="btn btn-mint min-h-14 text-lg"
            >
              {step < LAST_STEP
                ? "Next"
                : isMinting
                  ? "Minting…"
                  : address
                    ? "Mint forever"
                    : "Connect wallet to mint"}
            </button>
            {step > 0 && (
              <button
                type="button"
                onClick={() => goTo(step - 1)}
                disabled={isMinting}
                className="btn btn-quiet"
              >
                Back
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
};
