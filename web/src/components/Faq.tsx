import { APP_CONFIG } from "@/config/app";

const network = APP_CONFIG.evmNetwork.name;

const QUESTIONS = [
  {
    question: "What is Eternal Mint?",
    answer: `Eternal Mint is a decentralized NFT minting dapp. It mints ERC-1155 tokens on ${network} and stores both the picture and its details on the Autonomys distributed storage network, so they stay retrievable.`,
  },
  {
    question: "How is my NFT stored permanently?",
    answer:
      "Each upload is content-addressed on Autonomys Auto-Drive, the network’s distributed storage layer. The resulting address is written into the token on chain, so anyone can find the picture directly from the token. No off-chain database is required.",
  },
  {
    question: "Which network does Eternal Mint run on?",
    answer: `The smart contract lives on ${network}. The Autonomys network uses a proof-of-storage consensus that rewards keeping data for the long term, which suits permanent NFTs.`,
  },
  {
    question: "Do I need to run my own node to view NFTs?",
    answer:
      "No. Anyone can browse, transfer and view Eternal Mint NFTs through the public Autonomys gateway. It is the same data that on-chain clients resolve.",
  },
];

export const Faq: React.FC = () => (
  <div>
    {QUESTIONS.map(({ question, answer }) => (
      <details key={question} className="group border-b border-border">
        <summary className="flex list-none items-center justify-between gap-4 py-[18px] [&::-webkit-details-marker]:hidden">
          <h3 className="text-[19px] leading-snug">{question}</h3>
          <span
            aria-hidden="true"
            className="text-2xl leading-none transition-transform group-open:rotate-45 motion-reduce:transition-none"
          >
            +
          </span>
        </summary>
        <p className="max-w-[66ch] pb-5">{answer}</p>
      </details>
    ))}
  </div>
);
