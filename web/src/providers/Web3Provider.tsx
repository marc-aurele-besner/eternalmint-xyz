"use client";

import {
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

const config = getDefaultConfig({
  appName: "Eternal Mint",
  projectId: process.env.NEXT_PUBLIC_PROJECT_ID || "",
  chains: [autonomysAutoEVM],
  ssr: true,
});

const themeOptions = {
  accentColor: "#B40FBE",
  accentColorForeground: "white",
  borderRadius: "small",
  fontStack: "system",
  overlayBlur: "small",
} as const;

export const Web3Provider: FC<{ children: ReactNode }> = ({ children }) => {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider
          theme={{
            lightMode: lightTheme(themeOptions),
            darkMode: darkTheme(themeOptions),
          }}
        >
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
};
