"use client";

import {
  cssStringFromTheme,
  darkTheme,
  getDefaultConfig,
  lightTheme,
  RainbowKitProvider,
} from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { FC, ReactNode, useState } from "react";
import { WagmiProvider } from "wagmi";
import { autonomysAutoEVM } from "@/config/chains";
import { useI18n } from "@/i18n/I18nProvider";

const config = getDefaultConfig({
  appName: "Eternal Mint",
  projectId: process.env.NEXT_PUBLIC_PROJECT_ID || "",
  chains: [autonomysAutoEVM],
  ssr: true,
});

const themeOptions = {
  accentColor: "#1E58FC",
  accentColorForeground: "white",
  borderRadius: "medium",
  fontStack: "system",
  overlayBlur: "small",
} as const;

// The wallet windows follow the theme switch through CSS, like the page does.
const themeCss = `
  :root { ${cssStringFromTheme(lightTheme(themeOptions))} }
  :root[data-theme="dark"] { ${cssStringFromTheme(darkTheme(themeOptions), {
    extends: lightTheme(themeOptions),
  })} }
`;

export const Web3Provider: FC<{ children: ReactNode }> = ({ children }) => {
  const [queryClient] = useState(() => new QueryClient());
  const { locale } = useI18n();

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider theme={null} locale={locale}>
          <style dangerouslySetInnerHTML={{ __html: themeCss }} />
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
};
