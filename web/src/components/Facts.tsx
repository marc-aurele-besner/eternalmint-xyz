"use client";

import { useEffect, useState } from "react";

export interface Fact {
  label: string;
  value: React.ReactNode;
  /** Adds a Copy button that puts this on the clipboard. */
  copy?: string;
}

const CopyButton: React.FC<{ text: string; label: string }> = ({
  text,
  label,
}) => {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <button
      type="button"
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setState("copied"),
          () => setState("failed"),
        )
      }
      aria-label={`Copy ${label.toLowerCase()}`}
      className="min-h-11 px-2 text-sm font-semibold underline underline-offset-3 sm:min-h-8"
    >
      <span role="status">
        {state === "copied" ? "Copied" : state === "failed" ? "Blocked" : "Copy"}
      </span>
    </button>
  );
};

export const Facts: React.FC<{ facts: Fact[] }> = ({ facts }) => (
  <dl>
    {facts.map(({ label, value, copy }) => (
      <div
        key={label}
        className="grid min-h-12 grid-cols-[104px_minmax(0,1fr)] items-center gap-3 border-b border-border py-1.5 sm:grid-cols-[132px_minmax(0,1fr)]"
      >
        <dt className="text-muted">{label}</dt>
        <dd className="wrap-anywhere">
          {value}
          {copy && <CopyButton text={copy} label={label} />}
        </dd>
      </div>
    ))}
  </dl>
);

export const ExternalLink: React.FC<{
  href: string;
  className?: string;
  children: React.ReactNode;
}> = ({
  href,
  className = "inline-flex min-h-11 items-center font-mono text-sm underline underline-offset-3 sm:min-h-8",
  children,
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={className}
  >
    {children}
  </a>
);
