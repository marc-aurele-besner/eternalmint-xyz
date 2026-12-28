"use client";

import { useState } from "react";
import { fill } from "@/i18n/createI18n";
import { useI18n } from "@/i18n/I18nProvider";
import { NFT } from "@/types";
import { TransferModal } from "./TransferModal";

interface TransferButtonProps {
  nft: NFT;
  available: number;
  onTransferred: () => void;
  className?: string;
}

export const TransferButton: React.FC<TransferButtonProps> = ({
  nft,
  available,
  onTransferred,
  className = "",
}) => {
  const t = useI18n().t.transfer;
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={available === 0}
        aria-label={fill(t.label, { name: nft.name })}
        className={`btn ${className}`}
      >
        {available === 0 ? t.none : t.action}
      </button>
      {open && (
        <TransferModal
          nft={nft}
          available={available}
          onClose={() => setOpen(false)}
          onTransferred={onTransferred}
        />
      )}
    </>
  );
};
