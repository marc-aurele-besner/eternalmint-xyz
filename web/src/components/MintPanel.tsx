"use client";

import { useConnectModal } from "@rainbow-me/rainbowkit";
import Link from "next/link";
import { useEffect, useId, useRef } from "react";
import { FileRejection, useDropzone } from "react-dropzone";
import { useAccount } from "wagmi";
import { APP_CONFIG, getGatewayUrl, getTransactionUrl } from "@/config/app";
import { nftRoute, Routes } from "@/constants/routes";
import { fill } from "@/i18n/createI18n";
import { useI18n } from "@/i18n/I18nProvider";
import {
  changeField,
  changePicture,
  checkDraft,
  Draft,
  finishMint,
  refusePicture,
  startMint,
  useMint,
} from "@/lib/mintStore";
import { MintStage } from "@/types";
import { truncate, truncateCid } from "@/utils/format";
import { ExternalLink } from "./ExternalLink";
import { Facts } from "./Facts";
import { Icon } from "./Icon";

const STAGES: MintStage[] = ["picture", "metadata", "token"];
const MAX_MB = APP_CONFIG.storage.maxImageSizeMB;

const onDrop = (accepted: File[], rejected: FileRejection[]) => {
  if (accepted[0]) return changePicture(accepted[0]);
  const code = rejected[0]?.errors[0]?.code;
  if (!code) return;
  refusePicture(
    code === "file-too-large"
      ? "size"
      : code === "file-invalid-type"
        ? "type"
        : "many",
  );
};

const PicturePicker: React.FC = () => {
  const { t } = useI18n();
  const { picture, errors, stage } = useMint();
  const errorId = useId();
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: Object.fromEntries(
      APP_CONFIG.storage.supportedImageTypes.map((type) => [type, []]),
    ),
    maxSize: MAX_MB * 1024 * 1024,
    multiple: false,
    disabled: stage !== null,
  });

  return (
    <div>
      {/* Beside the button, not in it: a button must not contain an input. */}
      <input {...getInputProps({ "aria-label": t.form.choose })} />
      <div
        {...getRootProps({
          role: "button",
          "aria-describedby": errors.picture ? errorId : undefined,
          className: `grid rounded-card bg-surface hover:border-[#1e58fc] ${
            stage ? "opacity-60" : "cursor-pointer"
          } ${
            picture
              ? "grid-cols-[72px_minmax(0,1fr)] items-center gap-3.5 border p-2.5"
              : "min-h-[210px] content-center justify-items-center gap-1.5 border-[1.5px] border-dashed p-5 text-center"
          } ${
            isDragActive
              ? "border-[#1e58fc]"
              : picture
                ? "border-border"
                : "border-muted"
          }`,
        })}
      >
        {picture ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={picture.url}
              alt={fill(t.form.picture, { file: picture.file.name })}
              onError={() => refusePicture("unreadable")}
              className="size-18 rounded-lg object-cover"
            />
            <span className="text-sm text-muted">{t.form.change}</span>
          </>
        ) : (
          <>
            <Icon name="plus" className="size-8.5 text-primary" />
            <b className="text-[19px] font-semibold">
              {isDragActive ? t.form.release : t.form.choose}
            </b>
            <span className="text-sm text-muted">
              {fill(t.form.drop, { size: MAX_MB })}
            </span>
          </>
        )}
      </div>
      {errors.picture && (
        <p
          id={errorId}
          role="alert"
          className="pt-1.5 text-sm font-semibold text-danger"
        >
          {fill(t.form.errors[errors.picture], { size: MAX_MB })}
        </p>
      )}
    </div>
  );
};

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  name: keyof Draft;
  label: string;
  multiline?: boolean;
}

const Field: React.FC<FieldProps> = ({
  name,
  label,
  multiline = false,
  ...inputProps
}) => {
  const { t } = useI18n();
  const { draft, errors, stage } = useMint();
  const id = useId();
  const error = errors[name];
  const shared = {
    id,
    name,
    value: draft[name],
    disabled: stage !== null,
    autoComplete: "off",
    "aria-invalid": !!error,
    "aria-describedby": error ? `${id}-error` : undefined,
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => changeField(name, event.target.value),
  };
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="font-[650]">
        {label}
      </label>
      {multiline ? (
        <textarea rows={2} {...shared} className="field resize-y" />
      ) : (
        <input {...inputProps} {...shared} className="field" />
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm font-semibold text-danger">
          {t.form.errors[error]}
        </p>
      )}
    </div>
  );
};

const Progress: React.FC<{ stage: MintStage }> = ({ stage }) => {
  const { t } = useI18n();
  const at = STAGES.indexOf(stage);
  return (
    <ol role="status" className="grid gap-2">
      {STAGES.map((key, i) => (
        <li
          key={key}
          className={`flex items-center gap-3 ${i === at ? "font-bold" : "text-muted"}`}
        >
          <span
            aria-hidden="true"
            className={`size-3.5 shrink-0 rounded-full border-2 ${
              i < at
                ? "border-success bg-success"
                : i === at
                  ? "border-primary border-r-transparent motion-safe:animate-spin"
                  : "border-muted"
            }`}
          />
          {t.stages[key]}
          {i < at && <span className="sr-only">, {t.stages.done}</span>}
        </li>
      ))}
    </ol>
  );
};

const Failure: React.FC = () => {
  const { t, path } = useI18n();
  const { failure } = useMint();
  if (!failure) return null;
  const [before, after] = t.failure.check.split("{link}");
  return (
    <p role="alert" className="rounded-card border border-danger px-4 py-3.5">
      <b>{t.failure[failure]}</b> {t.failure.kept}
      {/* The last step may have gone through even though we lost touch. */}
      {failure === "unfinished" && (
        <>
          {" "}
          {before}
          <Link
            href={path(Routes.MY_NFTS)}
            className="underline underline-offset-3"
          >
            {t.nav.mine}
          </Link>
          {after}
        </>
      )}
    </p>
  );
};

const Created: React.FC = () => {
  const { t, path, copies } = useI18n();
  const { created } = useMint();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The form is gone, so take the reader to what replaced it.
  useEffect(() => headingRef.current?.focus(), []);

  if (!created) return null;
  const { name, supply, picture, result } = created;
  return (
    <div className="grid gap-4.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={picture.url}
        alt={name}
        className="size-50 rounded-card object-cover"
      />
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="outline-none wrap-anywhere"
      >
        {fill(t.created.title, { name })}
      </h1>
      <p role="status">
        {supply === 1
          ? t.created.one
          : fill(t.created.other, { copies: copies(supply) })}
      </p>
      <div className="flex flex-wrap gap-2">
        <Link
          href={path(nftRoute(result.tokenId))}
          onNavigate={finishMint}
          className="btn btn-main"
        >
          {t.created.see}
        </Link>
        <button type="button" onClick={finishMint} className="btn">
          {t.created.again}
        </button>
      </div>
      <Facts
        facts={[
          {
            label: t.created.transaction,
            value: (
              <ExternalLink href={getTransactionUrl(result.txHash)}>
                <span className="font-mono text-sm">
                  {truncate(result.txHash, 10, 8)}
                </span>
              </ExternalLink>
            ),
            copy: result.txHash,
          },
          ...(["image", "metadata"] as const).map((key) => ({
            label: t.created[key],
            value: (
              <ExternalLink href={getGatewayUrl(result.cids[key])}>
                <span className="font-mono text-sm">
                  {truncateCid(result.cids[key])}
                </span>
              </ExternalLink>
            ),
            copy: result.cids[key],
          })),
        ]}
      />
    </div>
  );
};

/**
 * The whole job in one place. It asks only for a picture; the other questions
 * appear once there is one. `heading` holds the page's own H1.
 */
export const MintPanel: React.FC<{ heading: React.ReactNode }> = ({
  heading,
}) => {
  const { t } = useI18n();
  const { address } = useAccount();
  const { openConnectModal } = useConnectModal();
  const { picture, stage, created } = useMint();
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (stage) return;
    if (!checkDraft()) {
      // After React has marked the fields, go to the first one to correct.
      requestAnimationFrame(() =>
        formRef.current
          ?.querySelector<HTMLElement>("[aria-invalid=true]")
          ?.focus(),
      );
      return;
    }
    if (address) void startMint(address);
    else openConnectModal?.();
  };

  return (
    <div className="grid content-center-safe md:sticky md:top-(--header) md:-mx-1 md:max-h-[calc(100svh-var(--header))] md:min-h-[calc(100svh-96px)] md:overflow-y-auto md:px-1 md:py-4 max-md:py-4">
      {created ? (
        <Created />
      ) : (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          noValidate
          className="grid gap-5"
        >
          {heading}
          <PicturePicker />
          {picture && (
            <div className="grid gap-4 motion-safe:animate-[rise_0.3s_ease-out]">
              <Field name="name" label={t.form.name} />
              <Field name="description" label={t.form.description} multiline />
              <div className="grid grid-cols-[minmax(96px,auto)_minmax(0,1fr)] gap-3">
                <div className="w-26">
                  <Field
                    name="supply"
                    label={t.form.copies}
                    type="number"
                    min={1}
                    step={1}
                    inputMode="numeric"
                  />
                </div>
                <Field
                  name="link"
                  label={t.form.link}
                  type="url"
                  placeholder="https://"
                />
              </div>
              {stage && <Progress stage={stage} />}
              <Failure />
              <button
                type="submit"
                disabled={stage !== null}
                className="btn btn-main min-h-14 text-lg max-md:w-full"
              >
                {stage
                  ? t.form.busy
                  : address
                    ? t.form.submit
                    : t.form.connect}
              </button>
              <p className="text-sm text-muted">{t.form.permanent}</p>
            </div>
          )}
        </form>
      )}
    </div>
  );
};
