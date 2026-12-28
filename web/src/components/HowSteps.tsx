import { I18n } from "@/i18n/server";

/** The three steps, under a line that fills in as you scroll past. */
export const HowSteps: React.FC<{ i18n: I18n; as?: "h1" | "h2" }> = ({
  i18n: { t },
  as: Heading = "h2",
}) => (
  <section className="steps-track section">
    <Heading>{t.how.title}</Heading>
    <ol className="steps grid gap-8 max-md:pl-6 md:grid-cols-3 md:pt-7">
      {t.how.steps.map(({ title, text }) => (
        <li key={title} className="grid content-start gap-2">
          <h3 className="text-xl">{title}</h3>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  </section>
);
