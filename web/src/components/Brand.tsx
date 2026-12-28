import Image from "next/image";
import Link from "next/link";

export const Brand: React.FC<{
  href: string;
  label: string;
  className?: string;
}> = ({ href, label, className = "" }) => (
  <Link
    href={href}
    aria-label={label}
    className="inline-flex min-h-11 items-center gap-2 text-foreground md:gap-2.5"
  >
    <Image src="/logo.svg" alt="" width={34} height={34} unoptimized />
    <span
      className={`font-brand text-[17px] leading-none font-light tracking-tight whitespace-nowrap md:text-[21px] ${className}`}
    >
      <b className="font-extrabold">Eternal</b> Mint
    </span>
  </Link>
);
