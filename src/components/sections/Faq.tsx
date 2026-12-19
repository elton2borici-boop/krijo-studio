"use client";

import { useState } from "react";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { IconSwap } from "@/components/ui/IconSwap";
import { faqs } from "@/content/faqs";

function FaqItem({
  q,
  a,
  index,
}: {
  q: string;
  a: string;
  index: number;
}) {
  const [open, setOpen] = useState(false);
  const questionId = `faq-pyetje-${index}`;
  const panelId = `faq-pergjigje-${index}`;

  return (
    <li>
      {/* The row itself grows to hold its answer (.faq-item). */}
      <details
        className="faq-item"
        onToggle={(event) => setOpen(event.currentTarget.open)}
      >
        <summary
          id={questionId}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-fg [&::-webkit-details-marker]:hidden"
        >
          <span className="font-display text-lg font-semibold leading-snug sm:text-xl">
            {q}
          </span>
          <IconSwap
            icons={["plus", "minus"]}
            active={open ? "minus" : "plus"}
            className="size-5 shrink-0"
          />
        </summary>
        <div id={panelId} role="region" aria-labelledby={questionId}>
          <p className="max-w-2xl pb-8 text-base leading-relaxed text-fg-muted">
            {a}
          </p>
        </div>
      </details>
    </li>
  );
}

export function Faq() {
  return (
    <Section id="faq" tone="raised" labelledBy="faq-titulli">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <SectionHeading
          id="faq-titulli"
          className="lg:col-span-4"
          title="Pyetjet që na bëjnë më shpesh"
          lede="Nuk e gjete përgjigjen këtu? Na shkruaj me email, zakonisht përgjigjemi brenda 24 orësh gjatë ditëve të punës."
        />

        <ul
          role="list"
          className="faq-list divide-y divide-hairline border-y border-hairline lg:col-span-7 lg:col-start-6"
        >
          {faqs.map((f, i) => (
            <FaqItem key={f.q} q={f.q} a={f.a} index={i} />
          ))}
        </ul>
      </div>
    </Section>
  );
}
