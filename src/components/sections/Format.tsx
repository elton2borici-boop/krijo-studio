"use client";

import { useState } from "react";
import { Section } from "@/components/ui/Section";
import { CheckIcon } from "@/components/ui/CheckIcon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WorkCard } from "./WorkCard";
import {
  GastroPreview,
  LawPreview,
  ShopPreview,
  StudioPreview,
} from "./SiteMocks";
import { cn } from "@/lib/utils";
import { durationForUse } from "@/lib/motion";
import { formats, type MockId } from "@/content/formats";
import { ButtonLink } from "@/components/ui/Button";

const mocks: Record<MockId, React.ComponentType> = {
  gastro: GastroPreview,
  law: LawPreview,
  studio: StudioPreview,
  shop: ShopPreview,
};

export function Format() {
  // `previous` stays under the incoming page while it wipes in; `uses` makes
  // that wipe shorter every time, until switching is instant.
  const [{ selected, previous, uses }, setPick] = useState({
    selected: 0,
    previous: 0,
    uses: 0,
  });
  const current = formats[selected];
  const Mock = mocks[current.example.mock];
  const PreviousMock = mocks[formats[previous].example.mock];
  const wipeMs = uses === 0 ? 0 : durationForUse(uses);

  function pick(i: number) {
    if (i === selected) return;
    setPick({ selected: i, previous: selected, uses: uses + 1 });
  }

  return (
    <Section id="punet" tone="raised" labelledBy="punet-titulli">
      <SectionHeading
        id="punet-titulli"
        title="Cili format i përshtatet markës sate?"
        lede="Zgjidh një strukturë për të parë një shembull të plotë. Pamjet janë ilustruese, ndërsa portofolin me faqe klientësh e ndajmë me kërkesë."
      />

      <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Picker — left column on desktop, full width on mobile. One
            highlight slides between the rows; the rest stay dimmed. */}
        <ul
          role="list"
          aria-label="Formatet e mundshme"
          className="relative grid auto-rows-fr lg:sticky lg:top-28 lg:col-span-5 lg:self-start"
        >
          <li
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 rounded-control bg-stage transition-transform ease-out-soft"
            style={{
              height: `${100 / formats.length}%`,
              transform: `translateY(${selected * 100}%)`,
              transitionDuration: `${wipeMs}ms`,
            }}
          />
          {formats.map((f, i) => {
            const isActive = i === selected;
            return (
              <li key={f.title} className="relative grid">
                <button
                  type="button"
                  aria-pressed={isActive}
                  aria-controls="punet-preview"
                  onClick={() => pick(i)}
                  className={cn(
                    "flex min-h-16 w-full items-center justify-between gap-4 rounded-control px-5 text-left transition-colors duration-150 lg:min-h-20",
                    isActive ? "text-fg" : "text-fg-muted hover:text-fg"
                  )}
                >
                  <span className="font-display text-xl font-bold leading-tight tracking-tight lg:text-2xl">
                    {f.title}
                  </span>
                  <span className="shrink-0 text-sm">{f.tag}</span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Preview panel — right column on desktop, below picker on mobile */}
        <div
          id="punet-preview"
          aria-live="polite"
          className="flex flex-col gap-6 rounded-card bg-stage p-5 sm:p-8 lg:col-span-7"
        >
          <p className="text-base leading-relaxed text-fg">{current.text}</p>

          <WorkCard
            domain={current.example.domain}
            title={current.example.label}
            caption={current.example.caption}
            underlay={uses > 0 && <PreviousMock />}
            wipeMs={wipeMs}
            large
          >
            <Mock />
          </WorkCard>

          <div className="grid gap-6 border-t border-hairline pt-6 sm:grid-cols-2">
            <ul className="flex flex-col gap-2.5">
              {current.bullets.map((b) => (
                <li key={b} className="flex gap-2.5 text-sm leading-relaxed text-fg">
                  <CheckIcon />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col items-start justify-between gap-5">
              <p className="text-sm leading-relaxed text-fg">{current.best}</p>
              <ButtonLink href="#kontakt">Ky format më përshtatet</ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
