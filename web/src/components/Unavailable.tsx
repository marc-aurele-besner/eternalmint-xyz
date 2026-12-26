import { getContractUrl } from "@/config/app";
import { ExternalLink } from "./Facts";
import { Notice } from "./Notice";

/** For when neither the index nor the contract could be read. */
export const Unavailable: React.FC<{
  title: string;
  as?: "h1" | "h2";
  action?: React.ReactNode;
}> = ({ title, as, action }) => (
  <Notice
    title={title}
    as={as}
    role="alert"
    actions={
      <>
        {action}
        <ExternalLink href={getContractUrl()} className="btn">
          See the contract
        </ExternalLink>
      </>
    }
  >
    Neither our index nor the network answered. The works are safe: they are on
    the chain, and only our view of them is missing. Please try again in a few
    minutes.
  </Notice>
);
