/** Shared motion helpers for the few interactions that animate from JS. */

export const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * How far something follows the pointer once it is dragged `over` px past its
 * edge. It keeps moving, but less and less, and never reaches `limit`.
 */
export function rubberBand(over: number, limit: number) {
  return limit * (1 - 1 / ((over * 0.55) / limit + 1));
}

/**
 * The more often a control is used, the less it animates: a full entrance the
 * first time, shorter ones after that, then none. `uses` starts at 1.
 */
export function durationForUse(uses: number) {
  return [380, 240, 140][uses - 1] ?? 0;
}
