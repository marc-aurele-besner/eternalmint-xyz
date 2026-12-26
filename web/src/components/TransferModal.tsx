"use client";

import { APP_CONFIG, getTransactionUrl } from "@/config/app";
import { currentChain } from "@/config/chains";
import { SAFE_TRANSFER_FROM_ABI } from "@/constants/contract";
import { NFT } from "@/types";
import {
  formatCopies,
  formatNumber,
  truncate,
  truncateAddress,
} from "@/utils/format";
import { useEffect, useId, useRef, useState } from "react";
import { BaseError, isAddress } from "viem";
import {
  useAccount,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { Art } from "./Art";
import { Dialog } from "./Dialog";
import { ExternalLink } from "./Facts";

interface TransferModalProps {
  nft: NFT;
  /** Copies the connected wallet holds now. */
  available: number;
  onClose: () => void;
  /** Called once the transfer is confirmed, so balances can be read again. */
  onTransferred: () => void;
}

/** Render it to open it: each opening starts from a clean form. */
export const TransferModal: React.FC<TransferModalProps> = ({
  nft,
  available,
  onClose,
  onTransferred,
}) => {
  const id = useId();
  const { address } = useAccount();
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("1");
  const [submitted, setSubmitted] = useState(false);

  const write = useWriteContract();
  const receipt = useWaitForTransactionReceipt({ hash: write.data });
  const isBusy = write.isPending || (!!write.data && receipt.isLoading);

  const to = recipient.trim();
  const count = Number(amount);
  const recipientError = isAddress(to)
    ? null
    : "That is not a wallet address. It needs 0x and 40 characters.";
  const amountError =
    Number.isInteger(count) && count >= 1 && count <= available
      ? null
      : `Enter a number from 1 to ${formatNumber(available)}.`;

  const reported = useRef(false);
  useEffect(() => {
    if (!receipt.isSuccess || reported.current) return;
    reported.current = true;
    onTransferred();
  }, [receipt.isSuccess, onTransferred]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (!address || recipientError || amountError || isBusy) return;
    write.writeContract({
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
      chain: currentChain,
    });
  };

  const failure = write.error
    ? write.error instanceof BaseError
      ? write.error.shortMessage
      : write.error.message
    : null;

  return (
    <Dialog label={`Transfer ${nft.name}`} onClose={onClose} locked={isBusy}>
      <h2 className="pr-10 text-[26px]">Transfer</h2>
      <div className="grid grid-cols-[76px_minmax(0,1fr)] items-center gap-3.5">
        <Art nft={nft} sizes="76px" className="aspect-square object-cover" />
        <div>
          <p className="font-bold wrap-anywhere">{nft.name}</p>
          <p className="text-sm text-muted">Token {truncate(nft.tokenId, 6, 4)}</p>
          {!receipt.isSuccess && (
            <p className="text-sm text-muted">
              You hold {formatCopies(available)}
            </p>
          )}
        </div>
      </div>

      {receipt.isSuccess && write.data ? (
        <>
          <p role="status" className="border border-success p-4">
            <b>Sent.</b> {formatCopies(count)} went to {truncateAddress(to)}.{" "}
            <ExternalLink href={getTransactionUrl(write.data)}>
              View transaction
            </ExternalLink>
          </p>
          <button type="button" onClick={onClose} className="btn">
            Close
          </button>
        </>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="grid gap-4">
          <div className="grid gap-1.5">
            <label htmlFor={`${id}-to`} className="font-semibold">
              Send to
            </label>
            <input
              id={`${id}-to`}
              value={recipient}
              onChange={(event) => setRecipient(event.target.value)}
              placeholder="0x…"
              autoComplete="off"
              spellCheck={false}
              disabled={isBusy}
              aria-invalid={submitted && !!recipientError}
              aria-describedby={`${id}-to-hint`}
              className="field font-mono text-sm"
            />
            <p
              id={`${id}-to-hint`}
              className={`text-sm ${submitted && recipientError ? "font-semibold text-danger" : "text-muted"}`}
            >
              {(submitted && recipientError) ||
                "A wallet address: 0x and 40 characters"}
            </p>
          </div>
          <div className="grid gap-1.5">
            <label htmlFor={`${id}-amount`} className="font-semibold">
              How many
            </label>
            <input
              id={`${id}-amount`}
              type="number"
              inputMode="numeric"
              min={1}
              max={available}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              disabled={isBusy}
              aria-invalid={submitted && !!amountError}
              aria-describedby={`${id}-amount-hint`}
              className="field"
            />
            <p
              id={`${id}-amount-hint`}
              className={`text-sm ${submitted && amountError ? "font-semibold text-danger" : "text-muted"}`}
            >
              {(submitted && amountError) || `Up to ${formatNumber(available)}`}
            </p>
          </div>

          {failure && (
            <p role="alert" className="border border-danger p-4 wrap-anywhere">
              <b>The transfer was not sent.</b> {failure}
            </p>
          )}
          {write.data && receipt.isError && (
            <p role="alert" className="border border-danger p-4">
              <b>We could not confirm the transfer.</b> Check the{" "}
              <ExternalLink href={getTransactionUrl(write.data)}>
                transaction
              </ExternalLink>{" "}
              before you try again.
            </p>
          )}

          <p className="text-sm text-muted">Transfers cannot be undone.</p>
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={isBusy} className="btn btn-mint">
              {write.isPending
                ? "Confirm in your wallet…"
                : isBusy
                  ? "Transferring…"
                  : "Transfer"}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="btn btn-quiet"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </Dialog>
  );
};
