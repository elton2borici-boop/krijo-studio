import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { services } from "@/content/services";

/** Plain type on the page: six short entries don't need six boxes. */
export function Services() {
  return (
    <Section id="sherbimet" tone="raised" labelledBy="sherbimet-titulli">
      <SectionHeading
        id="sherbimet-titulli"
        title="Gjashtë fusha, të mbuluara në çdo projekt"
        lede="Nëse diçka del jashtë kësaj liste, e diskutojmë së bashku para se të nisim."
      />

      <ul
        role="list"
        className="mt-14 grid gap-x-16 gap-y-12 sm:mt-16 sm:grid-cols-2 lg:gap-x-24 lg:gap-y-16"
      >
        {services.map((s) => (
          <li key={s.title}>
            <h3 className="font-display text-2xl font-bold leading-tight tracking-tight text-fg">
              {s.title}
            </h3>
            <p className="mt-3 max-w-md text-base leading-relaxed text-fg-muted">
              {s.text}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
