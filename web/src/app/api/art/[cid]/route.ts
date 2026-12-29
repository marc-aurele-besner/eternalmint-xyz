import { NextRequest, NextResponse } from "next/server";
import { renderStill } from "@/lib/art";
import { ART_WIDTHS, isCid } from "@/lib/cid";

export const maxDuration = 60;

/** A stored picture as a small still. A CID never changes, so cache for good. */
export const GET = async (
  req: NextRequest,
  { params }: { params: Promise<{ cid: string }> },
) => {
  const { cid } = await params;
  const width = Number(req.nextUrl.searchParams.get("w"));
  if (!isCid(cid) || !ART_WIDTHS.some((allowed) => allowed === width)) {
    return NextResponse.json({ message: "Bad request" }, { status: 400 });
  }

  try {
    const still = await renderStill(cid, width);
    return new NextResponse(new Uint8Array(still), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      },
    });
  } catch (error) {
    console.error(`Failed to render art ${cid}`, error);
    return NextResponse.json(
      { message: "The picture could not be read" },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
};
