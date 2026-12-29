import type { Metadata } from "next";
import Link from "next/link";
import { Notice } from "@/components/Notice";
import { PageShell } from "@/components/PageShell";
import { Routes } from "@/constants/routes";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <PageShell>
      <div className="px-[clamp(16px,5vw,80px)] py-16">
        <Notice
          as="h1"
          title="Nothing hangs here"
          actions={
            <>
              <Link href={Routes.BROWSE} className="btn">
                Browse the gallery
              </Link>
              <Link href={Routes.HOME} className="btn btn-quiet">
                Go to the entrance
              </Link>
            </>
          }
        >
          If you followed a link to a work, check its token ID. It has to match
          exactly.
        </Notice>
      </div>
    </PageShell>
  );
}
