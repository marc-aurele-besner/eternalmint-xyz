"use client";

import { useEffect, useId, useRef, useState } from "react";
import { isAddress } from "viem";
import {
  useAccount,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { APP_CONFIG, getTransactionUrl } from "@/config/app";
import { currentChain } from "@/config/chains";
import { SAFE_TRANSFER_FROM_ABI } from "@/constants/contract";
import { fill } from "@/i18n/createI18n";
import { useI18n } from "@/i18n/I18nProvider";
import { NFT } from "@/types";
import { truncate, truncateAddress } from "@/utils/format";
import { Art } from "./Art";
import { Dialog } from "./Dialog";
import { ExternalLink } from "./ExternalLink";

interface TransferModalProps {
  nft: NFT;
  /** Copies the connected wallet holds now. */
  available: number;
  onClose: () => void;
  /** Called once the transfer is confirmed, so balances can be read again. */
  onTransferred: () => void;
}

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint: string;
  error: string | null;
}

const Field: React.FC<FieldProps> = ({
  label,
  hint,
  error,
  className = "",
  ...inputProps
}) => {
  const id = useId();
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-[650]">
        {label}
      </label>
      <input
        id={id}
        autoComplete="off"
        aria-invalid={!!error}
        aria-describedby={`${id}-hint`}
        className={`field ${className}`}
        {...inputProps}
      />
      <p
        id={`${id}-hint`}
        className={`text-sm ${error ? "font-semibold text-danger" : "text-muted"}`}
      >
        {error ?? hint}
      </p>
    </div>
  );
};

/** Render it to open it: each opening starts from a clean form. */
export const TransferModal: React.FC<TransferModalProps> = ({
  nft,
  available,
  onClose,
  onTransferred,
}) => {
  const { t: ui, copies, number } = useI18n();
  const t = ui.transfer;
  const { address, chainId } = useAccount();
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("1");
  const [submitted, setSubmitted] = useState(false);

  const network = useSwitchChain();
  const write = useWriteContract();
  const receipt = useWaitForTransactionReceipt({
    hash: write.data,
    chainId: currentChain.id,
  });
  const isAsking = network.isPending || write.isPending;
  const isBusy = isAsking || (!!write.data && receipt.isLoading);

  const to = recipient.trim();
  const count = Number(amount);
  const recipientError = isAddress(to) ? null : t.toError;
  const amountError =
    Number.isInteger(count) && count >= 1 && count <= available
      ? null
      : fill(t.amountError, { n: number(available) });

  const reported = useRef(false);
  useEffect(() => {
    if (!receipt.isSuccess || reported.current) return;
    reported.current = true;
    onTransferred();
  }, [receipt.isSuccess, onTransferred]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (!address || recipientError || amountError || isBusy) return;
    try {
      if (chainId !== currentChain.id) {
        await network.mutateAsync({ chainId: currentChain.id });
      }
      // With `chainId`, a wallet on any other network is refused.
      await write.mutateAsync({
        address: APP_CONFIG.contract.address as `0x${string}`,
        abi: SAFE_TRANSFER_FROM_ABI,
        functionName: "safeTransferFrom",
        args: [
          address,
          to as `0x${string}`,
          BigInt(nft.tokenId),
          BigInt(count),
          "0x",
        ],
        chainId: currentChain.id,
      });
    } catch (error) {
      // Shown below from `isError`. Often just a "no" in the wallet.
      console.warn("Transfer was not sent:", error);
    }
  };

  return (
    <Dialog
      label={fill(t.label, { name: nft.name })}
      closeLabel={t.close}
      onClose={onClose}
      locked={isBusy}
    >
      <h2 className="pr-10">{t.action}</h2>
      <div className="grid grid-cols-[76px_minmax(0,1fr)] items-center gap-3.5">
        <Art
          nft={nft}
          sizes="76px"
          className="aspect-square rounded-xl object-cover"
        />
        <div>
          <p className="font-bold wrap-anywhere">{nft.name}</p>
          <p className="text-sm text-muted">
            {fill(t.token, { id: truncate(nft.tokenId, 6, 4) })}
          </p>
          {!receipt.isSuccess && (
            <p className="text-sm text-muted">
              {fill(ui.mine.hold, { copies: copies(available) })}
            </p>
          )}
        </div>
      </div>

      {receipt.isSuccess && write.data ? (
        <>
          <p
            role="status"
            className="rounded-card border border-success px-4 py-3.5"
          >
            <b>{t.sent}</b>{" "}
            {fill(t.sentText, {
              copies: copies(count),
              address: truncateAddress(to),
            })}{" "}
            <ExternalLink href={getTransactionUrl(write.data)}>
              {t.view}
            </ExternalLink>
          </p>
          <button type="button" onClick={onClose} className="btn">
            {t.close}
          </button>
        </>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="grid gap-4">
          <Field
            label={t.to}
            hint={t.toHint}
            error={submitted ? recipientError : null}
            value={recipient}
            onChange={(event) => setRecipient(event.target.value)}
            placeholder="0x…"
            spellCheck={false}
            disabled={isBusy}
            className="font-mono text-sm"
          />
          <Field
            label={t.amount}
            hint={fill(t.amountHint, { n: number(available) })}
            error={submitted ? amountError : null}
            type="number"
            inputMode="numeric"
            min={1}
            max={available}
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            disabled={isBusy}
          />

          {!isAsking && (network.isError || write.isError) && (
            <p
              role="alert"
              className="rounded-card border border-danger px-4 py-3.5"
            >
              {t.failed}
            </p>
          )}
          {write.data && receipt.isError && (
            <p
              role="alert"
              className="rounded-card border border-danger px-4 py-3.5"
            >
              {t.unconfirmed}{" "}
              <ExternalLink href={getTransactionUrl(write.data)}>
                {t.view}
              </ExternalLink>
            </p>
          )}

          <p className="text-sm text-muted">{t.warning}</p>
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={isBusy} className="btn btn-main">
              {isAsking ? t.confirm : isBusy ? t.busy : t.action}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="btn btn-quiet"
            >
              {t.cancel}
            </button>
          </div>
        </form>
      )}
    </Dialog>
  );
};
