"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { mountCreatures } from "./heroCreatureScene";

/**
 * Reuse the decoded images as textures once the browser is idle. The
 * artwork is visible even without JS, GPU support or the animation chunk.
 */
export function HeroCreature() {
  const hostRef = useRef<HTMLDivElement>(null);
  const scene = useRef<ReturnType<typeof mountCreatures>>(undefined);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !("WebGL2RenderingContext" in window)) return;

    let cancelled = false;
    const load = async () => {
      const images = Array.from(host.querySelectorAll("img"));
      try {
        const [{ mountCreatures }] = await Promise.all([
          import("./heroCreatureScene"),
          ...images.map((image) => image.decode()),
        ]);
        if (cancelled) return;
        scene.current = mountCreatures(host, images);
        setReady(!!scene.current);
      } catch {
        // Failed image/chunk requests should never take down the homepage.
      }
    };

    let cancelLoad: () => void;
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(load, { timeout: 2000 });
      cancelLoad = () => window.cancelIdleCallback(id);
    } else {
      const id = setTimeout(load, 600);
      cancelLoad = () => clearTimeout(id);
    }

    return () => {
      cancelled = true;
      cancelLoad();
      scene.current?.dispose();
    };
  }, []);

  return (
    <>
      <div ref={hostRef} aria-hidden className="pond pointer-events-none absolute inset-0 -z-10">
        {["kohaku", "asagi"].map((name) => (
          <Image key={name} className={name} src={`/images/${name}.webp`} width={1024} height={420}
            alt="" loading="eager" unoptimized />
        ))}
      </div>
      {ready && (
        <button
          type="button"
          aria-label={paused ? "Luaj animacionin" : "Ndalo animacionin"}
          onClick={() => {
            scene.current?.pause(!paused);
            setPaused(!paused);
          }}
          className="absolute right-5 bottom-10 grid size-10 cursor-pointer place-items-center rounded-full border border-white/20 bg-canvas/40 text-fg-muted transition-colors hover:border-accent hover:text-fg sm:right-10"
        >
          <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d={paused ? "M4 2v12l10-6z" : "M4 2h2.5v12H4zm5.5 0H12v12H9.5z"} />
          </svg>
        </button>
      )}
    </>
  );
}
