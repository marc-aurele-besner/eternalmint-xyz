"use client";

import { useState } from "react";
import { NFT } from "@/types";
import { TransferModal } from "./TransferModal";

interface TransferButtonProps {
  nft: NFT;
  available: number;
  onTransferred: () => void;
}

export const TransferButton: React.FC<TransferButtonProps> = ({
  nft,
  available,
  onTransferred,
}) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={available === 0}
        aria-label={`Transfer ${nft.name}`}
        className="btn"
      >
        {available === 0 ? "None left" : "Transfer"}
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
