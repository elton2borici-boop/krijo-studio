import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/CheckIcon";
import { cn } from "@/lib/utils";
import { packages, priceUnit } from "@/content/packages";

/**
 * One table of four plans. Only the recommended one is filled, so there is a
 * single place to look first, and pointing at any plan dims the other three.
 */
export function Pricing() {
  return (
    <Section id="cmimet" labelledBy="cmimet-titulli">
      <SectionHeading
        id="cmimet-titulli"
        size="lg"
        title="Katër pako me çmime të hapura"
        lede="Çmimet janë në Euro, me TVSH të përfshirë dhe pa kosto të fshehura. Nëse të duhet diçka tjetër, të bëjmë një ofertë të personalizuar."
      />

      {/* Phones: a swipeable row (the next plan peeks), focusable so it can
          also be scrolled from the keyboard. `overscroll-x-contain` keeps the
          system's elastic pull at both ends without triggering "back".
          Tablets: 2×2. Desktop: 4 across. From 640px up each plan is a
          subgrid, so names, prices, buttons and lists line up across. */}
      <ul
        role="list"
        tabIndex={0}
        aria-label="Pakot"
        className="stage-focus -mx-4 mt-10 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain px-4 py-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-y-12 sm:overflow-visible sm:px-0 lg:-mx-6 lg:grid-cols-4"
      >
        {packages.map((p) => (
          <li
            key={p.id}
            className={cn(
              "flex w-[82vw] max-w-sm shrink-0 snap-center flex-col px-6 py-8 sm:row-span-5 sm:grid sm:w-auto sm:max-w-none sm:grid-rows-subgrid sm:gap-y-0",
              p.starred && "tone-ink rounded-card"
            )}
          >
            <h3 className="font-display text-2xl font-bold tracking-tight text-fg">
              {p.name}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">
              {p.description}
              {p.starred && (
                <span className="text-fg"> E rekomandojmë për biznese të reja.</span>
              )}
            </p>

            <div className="mt-6">
              <p className="flex items-baseline gap-1.5">
                <span className="font-display text-5xl font-bold tabular-nums leading-none tracking-tight text-fg">
                  {p.price}
                </span>
                <span className="text-sm font-medium text-fg-muted">
                  {priceUnit(p)}
                </span>
              </p>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                {p.note}
              </p>
            </div>

            {/* Right under the price. `data-interest` has the contact form
                pick this plan, so nobody has to choose it twice. */}
            <div className="mt-6">
              <ButtonLink
                href="#kontakt"
                data-interest={p.id}
                aria-label={`${p.cta}: ${p.name}`}
                variant={p.starred ? "primary" : "secondary"}
                className="w-full px-3"
              >
                {p.cta}
              </ButtonLink>
            </div>

            <ul className="mt-8 flex flex-col gap-3">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2.5 text-sm leading-snug text-fg">
                  <CheckIcon />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      {/* Swipe affordance: a peeking plan alone doesn't say the row scrolls. */}
      <p
        aria-hidden
        className="mt-3 text-center text-sm text-fg-muted sm:hidden"
      >
        Rrëshqit për të parë të gjitha pakot
      </p>

      <div className="mt-8 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed text-fg-muted">
          Pranojmë IBAN shqiptar, transfertë ndërkombëtare ose para në dorë.
        </p>
        <a
          href="#kontakt"
          data-interest="tjeter"
          className="link-underline inline-flex min-h-11 items-center text-sm font-medium text-accent"
        >
          Nuk je i sigurt? Bisedo me ne
        </a>
      </div>
    </Section>
  );
}
