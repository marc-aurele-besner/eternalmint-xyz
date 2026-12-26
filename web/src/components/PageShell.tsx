import { Footer } from "./Footer";
import { Header } from "./Header";

interface PageShellProps {
  /** Large H1 above the body. Leave it out when the page brings its own. */
  title?: string;
  /** Opens on a dark wall, so the header lies over it in white. */
  wall?: boolean;
  /** Keeps the header in view, for the long walk on the home page. */
  sticky?: boolean;
  children: React.ReactNode;
}

/**
 * Shared layout: skip link, header, `<main>` landmark and footer. A titled page
 * also gets the standard padding; the others run edge to edge.
 */
export const PageShell: React.FC<PageShellProps> = ({
  title,
  wall = false,
  sticky = false,
  children,
}) => (
  <div className="flex min-h-svh flex-col">
    <a
      href="#main-content"
      className="absolute left-4 z-50 -translate-y-full bg-background px-4 py-3 font-bold text-foreground focus:translate-y-4"
    >
      Skip to content
    </a>
    <Header
      className={`${wall ? "on-wall z-20 -mb-[78px]" : ""} ${sticky ? "sticky top-0" : "relative"}`}
    />
    <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
      {title ? (
        <div className="grid gap-9 px-[clamp(16px,5vw,80px)] pt-[clamp(20px,3vw,48px)] pb-20">
          <h1 className="text-[clamp(48px,9vw,140px)] leading-[0.9] tracking-[-0.055em]">
            {title}
          </h1>
          {children}
        </div>
      ) : (
        children
      )}
    </main>
    <Footer />
  </div>
);
