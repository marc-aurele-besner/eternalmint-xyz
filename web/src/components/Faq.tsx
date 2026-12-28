export interface Entry {
  title: string;
  text: string;
}

/** Questions that open one by one. `open` shows the first answer already. */
export const Faq: React.FC<{ questions: Entry[]; open?: boolean }> = ({
  questions,
  open = false,
}) => (
  <div>
    {questions.map(({ title, text }, i) => (
      <details
        key={title}
        open={open && i === 0}
        className="group border-b border-border"
      >
        <summary className="relative list-none py-[18px] pr-9 text-[17px] leading-snug font-semibold [&::-webkit-details-marker]:hidden">
          {title}
          <span
            aria-hidden="true"
            className="absolute top-3.5 right-1.5 text-[26px] leading-none font-medium"
          >
            <span className="group-open:hidden">+</span>
            <span className="hidden group-open:inline">–</span>
          </span>
        </summary>
        <p className="max-w-[66ch] pb-5">{text}</p>
      </details>
    ))}
  </div>
);

/** Short titles with a line or two under each. */
export const Points: React.FC<{ points: Entry[]; className?: string }> = ({
  points,
  className = "md:grid-cols-3",
}) => (
  <dl className={`grid gap-x-10 gap-y-6.5 ${className}`}>
    {points.map(({ title, text }) => (
      <div key={title}>
        <dt className="mb-1 text-lg leading-snug font-[650]">{title}</dt>
        <dd className="max-w-[60ch] text-muted">{text}</dd>
      </div>
    ))}
  </dl>
);
