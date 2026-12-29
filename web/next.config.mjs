/** @type {import('next').NextConfig} */
const nextConfig = {
  // wagmi's baseAccount connector pulls @coinbase/cdp-sdk, which lazily
  // imports optional @x402/* peers. Turbopack resolves those statically and
  // fails the build unless the SDK is left external.
  serverExternalPackages: ["@coinbase/cdp-sdk", "@base-org/account"],
};

export default nextConfig;
