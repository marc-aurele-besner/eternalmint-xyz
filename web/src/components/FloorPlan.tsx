"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Routes } from "@/constants/routes";
import { Dialog } from "./Dialog";

const ROOMS = [
  { href: Routes.HOME, name: "Entrance", about: "Walk the wall", span: "" },
  {
    href: Routes.BROWSE,
    name: "Gallery",
    about: "Every work, with search",
    span: "sm:col-span-2",
  },
  { href: Routes.CREATE, name: "Studio", about: "Add your own work", span: "" },
  {
    href: Routes.MY_NFTS,
    name: "Your collection",
    about: "What your wallet made or holds",
    span: "",
  },
  {
    href: Routes.HOW_IT_WORKS,
    name: "Visitor guide",
    about: "How it works, questions, network facts",
    span: "max-sm:col-span-2",
  },
];

/** The whole site as rooms. It is the only menu on a phone. */
export const FloorPlan: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const pathname = usePathname();
  return (
    <Dialog label="Floor plan" onClose={onClose} className="max-w-[780px]">
      <h2 className="text-[26px]">Floor plan</h2>
      <nav
        aria-label="All pages"
        className="grid grid-cols-2 border-[1.5px] border-foreground sm:grid-cols-[1fr_1.4fr_1fr]"
      >
        {ROOMS.map((room) => (
          <Link
            key={room.href}
            href={room.href}
            onClick={onClose}
            aria-current={pathname === room.href ? "page" : undefined}
            className={`grid min-h-24 content-between gap-6 border-[1.5px] border-foreground p-3.5 -outline-offset-4 hover:bg-surface aria-[current=page]:bg-foreground aria-[current=page]:text-background sm:min-h-32 sm:p-[18px] ${room.span}`}
          >
            <b className="font-display text-base leading-none font-extrabold sm:text-[22px]">
              {room.name}
            </b>
            <span>{room.about}</span>
          </Link>
        ))}
      </nav>
    </Dialog>
  );
};
