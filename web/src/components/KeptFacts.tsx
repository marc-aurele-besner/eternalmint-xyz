import { getContractUrl, getGatewayUrl } from "@/config/app";
import { I18n } from "@/i18n/server";
import { NFT } from "@/types";
import { ExternalLink } from "./ExternalLink";
import { Facts } from "./Facts";

/** Where to see, outside this site, the three things that make up an NFT. */
export const KeptFacts: React.FC<{ nft: NFT; i18n: I18n }> = ({
  nft,
  i18n: { t },
}) => (
  <Facts
    facts={[
      ...(nft.imageCid
        ? [
            {
              label: t.kept.picture,
              value: (
                <ExternalLink href={getGatewayUrl(nft.imageCid)}>
                  {t.kept.openPicture}
                </ExternalLink>
              ),
            },
          ]
        : []),
      {
        label: t.kept.details,
        value: (
          <ExternalLink href={getGatewayUrl(nft.cid)}>
            {t.kept.openDetails}
          </ExternalLink>
        ),
      },
      {
        label: t.kept.record,
        value: (
          <ExternalLink href={getContractUrl()}>
            {t.kept.openRecord}
          </ExternalLink>
        ),
      },
    ]}
  />
);
