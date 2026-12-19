"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { EdgeFade } from "@/components/ui/EdgeFade";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";
import { EASE_OUT, prefersReducedMotion, rubberBand } from "@/lib/motion";
import { steps } from "@/content/process";

const last = steps.length - 1;
/** The furthest the handle can be pulled past either end, in px. */
const STRETCH = 26;

/**
 * The four steps as a route you move along: a track with a handle to drag, the
 * stops named under it, and the detail for the current stop beneath that.
 *
 * Dragging is the pointer's version. The named stops are a regular tab list,
 * so clicks, arrow keys and screen readers get the same thing without it.
 *
 * The workshop photograph is the section's background here, not a band inside
 * it, so the steps read as notes laid over the work itself.
 */
export function Process() {
  const [active, setActive] = useState(0);
  /** Handle position in px while it is held; null once it settles on a stop. */
  const [held, setHeld] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLSpanElement>(null);

  function follow(e: React.PointerEvent) {
    const { left, width } = trackRef.current!.getBoundingClientRect();
    const x = e.clientX - left;
    setHeld(
      x < 0
        ? -rubberBand(-x, STRETCH)
        : x > width
          ? width + rubberBand(x - width, STRETCH)
          : x
    );
    const nearest = Math.round((x / width) * last);
    setActive(Math.min(last, Math.max(0, nearest)));
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const delta =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!delta) return;
    e.preventDefault();
    const next = active + delta;
    if (next < 0 || next > last) {
      // A route has ends. Past one, the handle gives a little and comes back.
      if (prefersReducedMotion()) return;
      handleRef.current?.animate(
        [
          { transform: "none" },
          { transform: `translateX(${delta * 10}px)`, offset: 0.35 },
          { transform: "none" },
        ],
        { duration: 280, easing: EASE_OUT }
      );
      return;
    }
    setActive(next);
    document.getElementById(`hap-${next}`)?.focus();
  }

  const position = held === null ? `${(active / last) * 100}%` : `${held}px`;

  return (
    <section
      id="procesi"
      className="tone-ink relative isolate py-52 sm:py-68"
      aria-labelledby="procesi-titulli"
    >
      {/* Background photograph, washed back far enough to sit under text. */}
      <div aria-hidden className="absolute inset-0 -z-20">
        <Image
          src="/images/tavolina.webp"
          alt=""
          fill
          sizes="100vw"
          // Under a 55–90% navy scrim, so the default quality is wasted bytes.
          quality={50}
          className="object-cover object-center"
        />
      </div>
      {/* Navy scrim: solid behind the text on the left, thinning past the
          last step so the photograph shows through as a deliberate image. On
          phones, where text spans the width, it stays even. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-canvas/90 lg:bg-transparent lg:bg-gradient-to-r lg:from-canvas lg:from-35% lg:via-canvas/85 lg:via-80% lg:to-canvas/55"
      />
      <EdgeFade side="top" />
      <EdgeFade side="bottom" />

      <Container>
        <SectionHeading
          id="procesi-titulli"
          title="Nga ideja te publikimi në katër hapa"
          lede="Tërhiq rrethin ose prek një hap për të parë çfarë ndodh në të."
        />

        {/* The stops are four equal columns. The track runs from the first to
            the fourth, so each stop's dot sits above the start of its name. */}
        <div
          ref={trackRef}
          aria-hidden
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            follow(e);
          }}
          onPointerMove={(e) => held !== null && follow(e)}
          onPointerUp={() => setHeld(null)}
          onPointerCancel={() => setHeld(null)}
          className={cn(
            "relative mt-10 ml-4 h-11 w-3/4 touch-pan-y select-none sm:mt-14",
            held === null ? "cursor-grab" : "cursor-grabbing"
          )}
        >
          <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-hairline-strong" />
          {steps.map((s, i) => (
            <span
              key={s.title}
              className={cn(
                "absolute top-1/2 size-2.5 -translate-1/2 rounded-full",
                i <= active ? "bg-accent" : "bg-hairline-strong"
              )}
              style={{ left: `${(i / last) * 100}%` }}
            />
          ))}
          <span
            className={cn(
              "absolute left-0 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-accent",
              held === null && "route-settle"
            )}
            style={{ width: `max(0px, ${position})` }}
          />
          <span
            className={cn(
              "absolute top-1/2 -translate-1/2",
              held === null && "route-settle"
            )}
            style={{ left: position }}
          >
            <span
              ref={handleRef}
              className={cn(
                "grid size-8 place-items-center rounded-full bg-accent-fill text-on-accent transition-[scale] duration-150",
                held !== null && "scale-115"
              )}
            >
              <svg
                viewBox="0 0 16 16"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 4.5 2.5 8 6 11.5M10 4.5 13.5 8 10 11.5" />
              </svg>
            </span>
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Hapat e procesit"
          onKeyDown={onKeyDown}
          className="mt-2 grid grid-cols-4"
        >
          {steps.map((s, i) => {
            const isActive = i === active;
            return (
              <button
                key={s.title}
                id={`hap-${i}`}
                role="tab"
                aria-selected={isActive}
                aria-controls="hap-detajet"
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActive(i)}
                className={cn(
                  "flex min-h-14 flex-col items-start gap-0.5 rounded-control py-1.5 pr-1 text-left transition-colors duration-150",
                  isActive ? "text-fg" : "text-fg-muted hover:text-fg"
                )}
              >
                <span className="font-display text-sm font-bold leading-tight min-[400px]:text-base sm:text-2xl">
                  {s.title}
                </span>
                <span className="text-xs text-fg-muted sm:text-sm">{s.days}</span>
              </button>
            );
          })}
        </div>

        {/* Every step is rendered, stacked into one grid cell, with only the
            active one visible. The grid sizes to the TALLEST step, so the
            panel — and therefore the section — keeps one height no matter
            which step is selected.

            Without this, each step's detail is a different length, the section
            grows and shrinks as you click, and the `fill` background image
            re-covers to the new box: the photo appears to zoom on every step
            change. Stable height is what stops that. */}
        <div
          id="hap-detajet"
          role="tabpanel"
          aria-labelledby={`hap-${active}`}
          className="mt-8 grid max-w-xl sm:mt-10"
        >
          {steps.map((s, i) => (
            <div
              key={s.title}
              aria-hidden={i !== active}
              className={cn(
                "[grid-area:1/1] transition-opacity duration-150",
                i === active ? "opacity-100" : "invisible opacity-0"
              )}
            >
              <p className="text-lg leading-relaxed text-fg sm:text-xl">{s.text}</p>
              <p className="mt-4 text-base leading-relaxed text-fg-muted">
                {s.detail}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
