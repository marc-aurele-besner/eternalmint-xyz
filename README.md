# Eternal Mint

<a href="https://eternalmint.xyz">
  <picture>
    <source 
      srcset="https://raw.githubusercontent.com/marc-aurele-besner/eternalmint-xyz/refs/heads/main/.github/images/eternalmint.png"
      media="(prefers-color-scheme: dark)"
    />
    <source
      srcset="https://raw.githubusercontent.com/marc-aurele-besner/eternalmint-xyz/refs/heads/main/.github/images/eternalmint.png"
      media="(prefers-color-scheme: light), (prefers-color-scheme: no-preference)"
    />
    <img
      alt="Eternal Mint"
      src="https://raw.githubusercontent.com/marc-aurele-besner/eternalmint-xyz/refs/heads/main/.github/images/eternalmint.png"
      width="100%"
  />
</a>

<a href="https://eternalmint.xyz">EternalMint.xyz</a>

**Mint Once, Own Forever: Fully Decentralized, Eternally Accessible NFTs.**

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app). Eternal Mint allows users to create and manage NFTs in a decentralized manner.

## Table of Contents

- [About](#about)
- [Getting Started](#getting-started)
- [Development](#development)
- [Features](#features)
- [Learn More](#learn-more)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## About

Eternal Mint is a platform for creating and managing NFTs that are fully decentralized and eternally accessible. Users can mint NFTs with custom names, supply, descriptions, and external links.

## Getting Started

To get started with this project, clone the repository and install the dependencies:

```bash
git clone https://github.com/marc-aurele-besner/eternalmint-xyz
cd eternalmint-xyz
cd web
deno install
```

## Development

Run the development server:

```bash
deno task dev
```

Open [http://localhost:3006](http://localhost:3006) with your browser to see the result.

You can start editing the home page by modifying `web/src/app/[locale]/page.tsx`. The page auto-updates as you edit the file.

### Languages

The site is in English, French and Spanish. English has no prefix (`/browse`); the others do (`/fr/browse`, `/es/browse`). All text lives in `web/src/i18n/en.ts`, `fr.ts` and `es.ts`. `en.ts` sets the shape, so a missing translation fails the type check.

## Features

- **Create NFTs**: Easily mint NFTs with a user-friendly interface.
- **Decentralized**: Fully decentralized platform ensuring eternal accessibility.
- **Customizable**: Add custom names, supply, descriptions, and external links to your NFTs.
- **Latest Creations**: View the latest NFTs created on the platform.
- **Languages and theme**: English, French and Spanish, in light, dark or system theme.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deployment

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request for any improvements or bug fixes.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
