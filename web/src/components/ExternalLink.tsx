export const ExternalLink: React.FC<{
  href: string;
  className?: string;
  children: React.ReactNode;
}> = ({
  href,
  className = "inline-flex min-h-11 items-center underline underline-offset-3 md:min-h-8",
  children,
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={className}
  >
    {children}
  </a>
);
