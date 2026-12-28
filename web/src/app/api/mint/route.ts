import { networkIdToString } from "@/app/api/utils/network";
import {
  getImageSizeErrorMessage,
  getImageTypeErrorMessage,
  isValidImageSize,
  isValidImageType,
} from "@/config/app";
import { MINT_ABI } from "@/constants/contract";
import { createAutoDriveApi } from "@autonomys/auto-drive";
import { NetworkId } from '@autonomys/auto-utils';
import { MintResult, MintStage, MintUpdate } from "@/types";
import { Contract, JsonRpcProvider, Wallet, id, isAddress } from "ethers";
import { revalidatePath } from "next/cache";
import { after, NextRequest, NextResponse } from "next/server";

const urlFromCid = (cid: string) =>
  `${process.env.NEXT_PUBLIC_HOST}/api/cid/${process.env.NEXT_PUBLIC_NETWORK}/${cid}`;

type MintInput = {
  name: string;
  supply: number;
  description: string;
  externalLink: string;
  media: File;
  buffer: Buffer;
  creator: string;
};

const mintNft = async (
  { name, supply, description, externalLink, media, buffer, creator }: MintInput,
  onStage: (stage: MintStage) => void
): Promise<MintResult> => {
  const driveClient = createAutoDriveApi({
    apiKey: process.env.AUTO_DRIVE_API_KEY!,
    network: networkIdToString(process.env.NEXT_PUBLIC_NETWORK as NetworkId),
  });

  onStage("picture");
  const imageCid = String(
    await driveClient.uploadFile(
      {
        read: async function* () {
          yield buffer;
        },
        name: media.name,
        mimeType: media.type,
        size: buffer.length,
      },
      {}
    )
  );

  onStage("metadata");
  const metadata = Buffer.from(
    JSON.stringify({
      description,
      external_url: externalLink,
      image: urlFromCid(imageCid),
      name,
      attributes: [],
    })
  );
  const metadataCid = String(
    await driveClient.uploadFile(
      {
        read: async function* () {
          yield metadata;
        },
        name: "metadata.json",
        mimeType: "application/json",
        size: metadata.length,
      },
      {}
    )
  );

  onStage("token");
  const provider = new JsonRpcProvider(process.env.NEXT_PUBLIC_RPC_ENDPOINT);
  const wallet = new Wallet(process.env.PRIVATE_KEY!, provider);
  const contract = new Contract(
    process.env.NEXT_PUBLIC_CONTRACT_ADDRESS!,
    MINT_ABI,
    wallet
  );
  const tx = await contract.mint(creator, metadataCid, supply);
  await tx.wait();

  return {
    // The contract derives the token ID the same way, in `getTokenId`.
    tokenId: BigInt(id(metadataCid)).toString(),
    txHash: tx.hash,
    cids: { image: imageCid, metadata: metadataCid },
  };
};

export const maxDuration = 60;

export const POST = async (req: NextRequest) => {
  if (!process.env.AUTO_DRIVE_API_KEY)
    return NextResponse.json(
      { message: "AutoDrive API key is not set" },
      { status: 500 }
    );
  if (!process.env.NEXT_PUBLIC_HOST)
    return NextResponse.json({ message: "Host is not set" }, { status: 500 });
  if (!process.env.NEXT_PUBLIC_NETWORK)
    return NextResponse.json(
      { message: "Network is not set" },
      { status: 500 }
    );
  if (!process.env.NEXT_PUBLIC_CONTRACT_ADDRESS)
    return NextResponse.json(
      { message: "Contract address is not set" },
      { status: 500 }
    );
  if (!process.env.PRIVATE_KEY)
    return NextResponse.json(
      { message: "Private key is not set" },
      { status: 500 }
    );

  try {
    const formData = await req.formData();
    console.log("Form Data:", formData);

    const name = formData.get("name") as string;
    const supply = parseInt(formData.get("supply") as string, 10);
    const description = formData.get("description") as string;
    const externalLink = formData.get("externalLink") as string;
    const media = formData.get("media") as File | null;
    const creator = formData.get("creator") as string;

    if (!name?.trim())
      return NextResponse.json({ message: "Name is required" }, { status: 400 });
    if (!Number.isSafeInteger(supply) || supply < 1)
      return NextResponse.json(
        { message: "Supply must be a whole number, 1 or more" },
        { status: 400 }
      );
    if (!isAddress(creator))
      return NextResponse.json(
        { message: "Creator must be a wallet address" },
        { status: 400 }
      );

    console.log("Received Data:", {
      name,
      supply,
      description,
      externalLink,
      media,
    });

    if (!media)
      return NextResponse.json(
        { message: "Media is required" },
        { status: 400 }
      );
    if (!isValidImageType(media.type))
      return NextResponse.json(
        { message: getImageTypeErrorMessage() },
        { status: 400 }
      );
    if (!isValidImageSize(media.size))
      return NextResponse.json(
        { message: getImageSizeErrorMessage() },
        { status: 400 }
      );

    const arrayBuffer = await media.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // From here on the answer streams, one JSON line per step, so the page can
    // say what is happening during the half minute this takes.
    let minted: MintResult | null = null;
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      start: async (controller) => {
        const send = (update: MintUpdate) => {
          try {
            controller.enqueue(encoder.encode(`${JSON.stringify(update)}\n`));
          } catch {
            // The visitor left. Finish the mint anyway: it cannot be undone
            // halfway, and they will find it in their collection.
          }
        };

        try {
          minted = await mintNft(
            { name, supply, description, externalLink, media, buffer, creator },
            (stage) => send({ stage })
          );
          send({ result: minted });
        } catch (error) {
          console.error("Error while minting:", error);
          send({ error: "The mint did not finish" });
        }
        try {
          controller.close();
        } catch {
          // Already closed by the visitor leaving.
        }
      },
    });

    after(() => {
      if (!minted) return;
      // Every language of the pages that list NFTs or link to their neighbours.
      revalidatePath("/[locale]", "page");
      revalidatePath("/[locale]/browse", "page");
      revalidatePath("/[locale]/nft/[tokenId]", "page");
    });

    return new NextResponse(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-store, no-transform",
      },
    });
  } catch (error) {
    console.error("Error processing request:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
};
