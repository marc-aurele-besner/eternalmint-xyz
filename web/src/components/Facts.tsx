"use client";

import { useEffect, useState } from "react";
import { fill } from "@/i18n/createI18n";
import { useI18n } from "@/i18n/I18nProvider";

export interface Fact {
  label: string;
  value: React.ReactNode;
  /** Adds a Copy button that puts this on the clipboard. */
  copy?: string;
}

const CopyButton: React.FC<{ text: string; what: string }> = ({
  text,
  what,
}) => {
  const t = useI18n().t.clipboard;
  const [state, setState] = useState<"copy" | "done" | "blocked">("copy");

  useEffect(() => {
    if (state === "copy") return;
    const timer = setTimeout(() => setState("copy"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <button
      type="button"
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setState("done"),
          () => setState("blocked"),
        )
      }
      aria-label={state === "copy" ? fill(t.label, { what }) : t[state]}
      className="min-h-11 px-2 text-sm font-semibold underline underline-offset-3 md:min-h-8"
    >
      <span role="status">{t[state]}</span>
    </button>
  );
};

export const Facts: React.FC<{ facts: Fact[] }> = ({ facts }) => (
  <dl className="w-full">
    {facts.map(({ label, value, copy }) => (
      <div
        key={label}
        className="grid min-h-12 grid-cols-[124px_minmax(0,1fr)] items-center gap-3 border-b border-border py-1.5 md:grid-cols-[140px_minmax(0,1fr)]"
      >
        <dt className="text-muted">{label}</dt>
        <dd className="wrap-anywhere">
          {value}
          {copy && <CopyButton text={copy} what={label} />}
        </dd>
      </div>
    ))}
  </dl>
);
