import { GoogleAnalytics } from "@next/third-parties/google";
import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import localFont from "next/font/local";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ThemeSync } from "@/components/Preferences";
import { REPOSITORY_URL, SITE_URL } from "@/config/app";
import { THEME_COLORS, THEME_SCRIPT } from "@/constants/theme";
import { LOCALES } from "@/i18n/config";
import { I18nProvider } from "@/i18n/I18nProvider";
import { i18nFrom, LocaleParams } from "@/i18n/server";
import { Web3Provider } from "@/providers/Web3Provider";
import "../globals.css";

const geistSans = localFont({
  src: "../../fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "../../fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

// Only the name next to the logo is set in this one.
const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

export const generateStaticParams = () =>
  LOCALES.map((locale) => ({ locale }));

export const generateMetadata = async ({
  params,
}: LocaleParams): Promise<Metadata> => {
  const { t } = await i18nFrom(params);
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: "Eternal Mint",
      template: "%s | Eternal Mint",
    },
    description: t.meta.home.description,
    keywords: [
      "NFT",
      "Web3",
      "Blockchain",
      "Eternal Mint",
      "Decentralized",
      "Crypto",
      "Token",
      "Permanent",
      "Autonomys",
    ],
    applicationName: "Eternal Mint",
    authors: [{ name: "Marc-Aurèle Besner", url: SITE_URL }],
    creator: "Marc-Aurèle Besner",
    publisher: "Eternal Mint",
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1, // no limit
        "max-image-preview": "large",
        "max-snippet": -1, // no limit
      },
    },
    icons: {
      icon: [
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      ],
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      ],
    },
    manifest: "/site.webmanifest",
  };
};

// Next.js 14+ requires themeColor to live on a separate `viewport` export.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
  colorScheme: "light dark",
};

// Site-wide structured data. Surfaced to crawlers as a single JSON-LD block
// so search engines can recognise Eternal Mint as a real-world dapp + org.
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Eternal Mint",
      url: SITE_URL,
      logo: `${SITE_URL}/images/EternalMint-LogoWithText.png`,
      sameAs: [
        REPOSITORY_URL,
        "https://github.com/marc-aurele-besner",
        "https://www.linkedin.com/in/marc-aurele-besner/",
        "https://x.com/marcaureleb",
        "https://x.com/eternalmint_xyz",
      ],
      founder: {
        "@type": "Person",
        name: "Marc-Aurèle Besner",
        url: "https://github.com/marc-aurele-besner",
      },
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#app`,
      name: "Eternal Mint",
      url: SITE_URL,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Any",
      inLanguage: LOCALES,
      description:
        "Mint Once, Own Forever: Fully Decentralized, Eternally Accessible NFTs on Autonomys.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      creator: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default async function LocaleLayout({
  children,
  params,
}: LocaleParams & { children: React.ReactNode }) {
  const i18n = await i18nFrom(params);
  const { locale, t } = i18n;

  return (
    // The theme script sets `data-theme` before React sees the page.
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${manrope.variable}`}
    >
      {process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID && (
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID} />
      )}
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </head>
      <body className="antialiased">
        <I18nProvider locale={locale} messages={t.ui}>
          <ThemeSync />
          <Web3Provider>
            <div className="flex min-h-svh flex-col">
              <a
                href="#main-content"
                className="absolute left-4 z-50 -translate-y-full rounded-card bg-background px-4 py-3 font-bold focus:translate-y-4"
              >
                {t.ui.nav.skip}
              </a>
              <Header />
              <main
                id="main-content"
                tabIndex={-1}
                className="flex-1 outline-none"
              >
                {children}
              </main>
              <Footer i18n={i18n} />
            </div>
          </Web3Provider>
        </I18nProvider>
      </body>
    </html>
  );
}
