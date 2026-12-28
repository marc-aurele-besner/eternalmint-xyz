import Link from "next/link";
import { FaHeart } from "react-icons/fa";
import { REPOSITORY_URL } from "@/config/app";
import { Routes } from "@/constants/routes";
import { I18n } from "@/i18n/server";
import { Brand } from "./Brand";
import { PreferenceSegments } from "./Preferences";

const PROFILES = [
  { href: "https://github.com/marc-aurele-besner", name: "GitHub" },
  {
    href: "https://www.linkedin.com/in/marc-aurele-besner/",
    name: "LinkedIn",
  },
  { href: "https://x.com/marcaureleb", name: "X" },
];

const linkClass =
  "inline-flex min-h-11 min-w-11 items-center hover:underline md:min-h-10";

const Column: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <nav
    aria-label={title}
    className="grid content-start justify-items-start"
  >
    <h2 className="mb-1 text-[15px] tracking-normal text-muted">{title}</h2>
    {children}
  </nav>
);

const Outside: React.FC<{ href: string; children: React.ReactNode }> = ({
  href,
  children,
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={linkClass}
  >
    {children}
  </a>
);

export const Footer: React.FC<{ i18n: I18n }> = ({ i18n: { t, path } }) => {
  const page = (href: Routes, text: string) => (
    <Link href={path(href)} className={linkClass}>
      {text}
    </Link>
  );

  return (
    <footer className="border-t border-border px-gutter pt-12 pb-16">
      <div className="mx-auto grid max-w-[1104px] grid-cols-2 gap-8 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
        <div className="grid content-start gap-2.5 text-muted max-md:col-span-full">
          <Brand href={path(Routes.HOME)} label={t.ui.nav.home} />
          <p className="max-w-[30ch]">{t.footer.about}</p>
        </div>
        <Column title={t.footer.pages}>
          {page(Routes.CREATE, t.ui.nav.create)}
          {page(Routes.BROWSE, t.ui.nav.explore)}
          {page(Routes.MY_NFTS, t.ui.nav.mine)}
        </Column>
        <Column title={t.footer.guide}>
          {page(Routes.HOW_IT_WORKS, t.ui.nav.how)}
          {page(Routes.WHY_IT_LASTS, t.ui.nav.why)}
          <Outside href={REPOSITORY_URL}>{t.footer.source}</Outside>
        </Column>
        <Column title={t.footer.follow}>
          {PROFILES.map(({ href, name }) => (
            <Outside key={href} href={href}>
              {name}
            </Outside>
          ))}
        </Column>
      </div>
      <div className="mx-auto flex max-w-[1104px] flex-wrap items-center gap-x-5 gap-y-3.5 pt-8">
        <PreferenceSegments />
        <p className="flex items-center gap-1.5 text-muted md:ml-auto">
          {t.footer.made}
          <FaHeart
            role="img"
            aria-label={t.footer.love}
            className="text-danger"
          />
          {t.footer.by}
        </p>
      </div>
    </footer>
  );
};
