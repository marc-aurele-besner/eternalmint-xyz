import Link from "next/link";
import { FaGithub, FaHeart, FaLinkedin, FaTwitter } from "react-icons/fa";
import { REPOSITORY_URL } from "@/config/app";
import { Routes } from "../constants/routes";

const PAGES = [
  { href: Routes.HOME, text: "Home" },
  { href: Routes.BROWSE, text: "Gallery" },
  { href: Routes.CREATE, text: "Add your work" },
  { href: Routes.HOW_IT_WORKS, text: "How it works" },
];

const PROFILES = [
  {
    href: "https://github.com/marc-aurele-besner",
    label: "Marc-Aurèle Besner on GitHub",
    Icon: FaGithub,
  },
  {
    href: "https://www.linkedin.com/in/marc-aurele-besner/",
    label: "Marc-Aurèle Besner on LinkedIn",
    Icon: FaLinkedin,
  },
  {
    href: "https://x.com/marcaureleb",
    label: "Marc-Aurèle Besner on X (Twitter)",
    Icon: FaTwitter,
  },
];

const link = "inline-flex min-h-11 items-center hover:underline";

export const Footer: React.FC = () => (
  <footer className="flex flex-wrap items-center justify-between gap-x-7 gap-y-2 px-[clamp(16px,5vw,80px)] py-7">
    <nav aria-label="Footer" className="flex flex-wrap gap-x-5">
      {PAGES.map(({ href, text }) => (
        <Link key={href} href={href} className={link}>
          {text}
        </Link>
      ))}
      <a
        href={REPOSITORY_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={link}
      >
        Source code
      </a>
    </nav>
    <p className="flex items-center gap-2">
      Made with <FaHeart role="img" aria-label="love" className="text-danger" />{" "}
      by Marc-Aurèle
    </p>
    <div className="flex">
      {PROFILES.map(({ href, label, Icon }) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="grid size-11 place-items-center"
        >
          <Icon size={22} aria-hidden="true" />
        </a>
      ))}
    </div>
  </footer>
);
