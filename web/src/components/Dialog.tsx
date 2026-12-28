"use client";

import { useEffect, useRef } from "react";

interface DialogProps {
  label: string;
  closeLabel: string;
  onClose: () => void;
  /** Keeps the dialog open while something is in flight. */
  locked?: boolean;
  children: React.ReactNode;
}

/**
 * Modal on the native `<dialog>`, which gives focus trapping, Esc and focus
 * return for free. Render it to open it, stop rendering it to close it.
 */
export const Dialog: React.FC<DialogProps> = ({
  label,
  closeLabel,
  onClose,
  locked = false,
  children,
}) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement as HTMLElement | null;
    if (!dialog.open) dialog.showModal();
    return () => {
      dialog.close();
      opener?.focus?.();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        if (!locked) onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current && !locked) onClose();
      }}
      className="m-auto max-h-[calc(100dvh-32px)] w-[calc(100vw-32px)] max-w-[460px] rounded-card bg-background text-foreground backdrop:bg-[rgb(8_6_12/0.62)]"
    >
      <div className="relative grid gap-4 p-7">
        {children}
        <button
          type="button"
          onClick={onClose}
          disabled={locked}
          aria-label={closeLabel}
          className="absolute top-3 right-3 size-11 text-3xl leading-none disabled:opacity-50"
        >
          ×
        </button>
      </div>
    </dialog>
  );
};
