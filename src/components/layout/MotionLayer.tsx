"use client";

import { useEffect } from "react";

/**
 * Pauses the hero wall while the hero is off-screen. Sections do not animate
 * on scroll: content is simply there when you reach it.
 */
export function MotionLayer() {
  useEffect(() => {
    const wall = document.querySelector<HTMLElement>(".hero-wall");
    if (!wall) return;

    const observer = new IntersectionObserver(([entry]) => {
      wall.classList.toggle("is-paused", !entry.isIntersecting);
    });
    observer.observe(wall);
    return () => observer.disconnect();
  }, []);

  return null;
}
