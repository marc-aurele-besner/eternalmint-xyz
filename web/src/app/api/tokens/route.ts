import { NextResponse } from "next/server";
import { listTokens } from "@/lib/tokens";

export const dynamic = "force-dynamic";

/** Every listed token, for pages that depend on the visitor's wallet. */
export const GET = async () => {
  try {
    return NextResponse.json(await listTokens(), {
      headers: { "Cache-Control": "public, s-maxage=15" },
    });
  } catch (error) {
    console.error("Failed to list tokens", error);
    return NextResponse.json(
      { message: "The token list could not be read" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
};
