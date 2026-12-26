interface NoticeProps {
  title: string;
  children: React.ReactNode;
  /** Buttons or links under the text. */
  actions?: React.ReactNode;
  as?: "h1" | "h2";
  role?: "alert" | "status";
}

/** What a page says when there is nothing to show, and what to do next. */
export const Notice: React.FC<NoticeProps> = ({
  title,
  children,
  actions,
  as: Heading = "h2",
  role,
}) => (
  <div
    role={role}
    className="grid max-w-[720px] justify-items-start gap-3.5 bg-surface p-[clamp(24px,5vw,56px)]"
  >
    <Heading className="text-[clamp(28px,4vw,44px)]">{title}</Heading>
    <p>{children}</p>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </div>
);
