// Coordinates are CSS pixels, measured from the top left of the pond.
export type Point = { x: number; y: number };
export type Lure = Point & { food: boolean };
export const SEGMENTS = 64;
const TAU = Math.PI * 2;

const clamp = (n: number, limit: number) => Math.max(-limit, Math.min(limit, n));
const angleDelta = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** A loose circuit around the type. On narrow screens the long stretches of
 * open water are above and below the copy instead of beside it. */
export function createSwimmer(width: number, height: number, second: boolean) {
  const narrow = width < 900;
  const length = (second ? 0.91 : 1) * (narrow
    ? Math.min(width * 0.59, height * 0.32)
    : Math.min(width * 0.34, height * 0.55, 510));
  const rx = width * (narrow ? 0.37 : 0.38);
  const ry = height * (narrow ? 0.335 : 0.32);
  const centerY = height * 0.53;
  // Stagger narrow-screen turns so both fish don't dive under the copy
  // at once. Keep the same angular speed there to maintain that spacing.
  let arc = narrow ? (second ? 1.26 : -0.73) : 0.45 + (second ? Math.PI : 0);
  let phase = second ? 4.2 : 0.8;
  let speed = 0.19;
  let strength = 0.6;
  const step = length / SEGMENTS;

  function route(a: number, time: number) {
    const s = Math.sin(a);
    const c = Math.cos(a);
    return {
      x: width / 2 - rx * c * (1 + 0.24 * s * s + 0.06 * Math.sin(time * 0.39 + 3 * a)),
      y: centerY + ry * s * (1 + 0.19 * c * c + 0.05 * Math.cos(time * 0.46 + a)),
    };
  }

  // Advance by distance rather than angle, so a wide viewport doesn't
  // accelerate the fish across the top and bottom of the screen.
  function advance(a: number, distance: number, time: number) {
    const p = route(a, time);
    const q = route(a + 0.01, time);
    return a + (distance * 0.01) / Math.max(0.01, Math.hypot(q.x - p.x, q.y - p.y));
  }

  let start = arc;
  const spine = Array.from({ length: SEGMENTS + 1 }, () => {
    const p = route(start, 0);
    start = advance(start, -step, 0);
    return p;
  });
  const head = spine[0];
  let heading = Math.atan2(head.y - spine[1].y, head.x - spine[1].x);

  function swim(dt: number, time: number, lure: Lure | null, other: Point) {
    // Bursts of thrust followed by a glide. A click takes priority over
    // curiosity about the pointer, but neither teleports the spine.
    const stroke = 0.5 + 0.5 * Math.sin(time * 1.72 + (second ? 2 : 0));
    const cruise = 0.14 + 0.11 * stroke;
    arc = narrow ? arc + dt * 0.19 : advance(arc, dt * cruise * length, time);
    const goal = lure ?? route(advance(arc, 0.15 * length, time), time);
    let dx = goal.x - head.x;
    let dy = goal.y - head.y;
    const distance = Math.hypot(dx, dy) / length;
    const separation = Math.hypot(head.x - other.x, head.y - other.y) / length;
    if (separation < 0.48 && !lure?.food) {
      dx += (head.x - other.x) * (0.48 - separation) * 4;
      dy += (head.y - other.y) * (0.48 - separation) * 4;
    }
    const turn = angleDelta(Math.atan2(dy, dx) - heading);
    const target = lure ? Math.min(lure.food ? 1.55 : 0.88, distance * 2.8)
      : Math.min(0.85, cruise * 0.5 + distance * 0.72);
    speed += (target * (0.68 + 0.32 * Math.cos(turn)) - speed) * (1 - Math.exp(-dt * 4));
    heading += clamp(turn * 4, 1.1 + speed * 2.2) * dt;
    head.x += Math.cos(heading) * length * speed * dt;
    head.y += Math.sin(heading) * length * speed * dt;
    strength += (Math.min(1, 0.15 + 0.4 * stroke + speed * 0.6) - strength) * (1 - Math.exp(-dt * 3));
    phase += TAU * (0.46 + 0.45 * stroke + speed * 0.85) * dt;

    // Fixed-length links propagate each turn toward the tail. Restrict
    // curvature to prevent the shoulders folding over on a tight reversal.
    let bearing = heading;
    for (let i = 1; i <= SEGMENTS; i++) {
      const prev = spine[i - 1];
      const p = spine[i];
      const aim = Math.atan2(prev.y - p.y, prev.x - p.x);
      bearing += clamp(angleDelta(aim - bearing), (i < 18 ? 2.3 : 4.6) / SEGMENTS);
      p.x = prev.x - step * Math.cos(bearing);
      p.y = prev.y - step * Math.sin(bearing);
    }
  }

  /** Deform a ribbon perpendicular to the spine. The head stays steady,
   * the tail flexes, and the paired fins scull independently of the beat. */
  function pose(time: number, put: (i: number, x: number, y: number, nx: number, ny: number, fold: number) => void) {
    for (let i = 0; i <= SEGMENTS; i++) {
      const t = i / SEGMENTS;
      const a = spine[Math.max(0, i - 1)];
      const b = spine[Math.min(SEGMENTS, i + 1)];
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      const nx = -Math.sin(angle);
      const ny = Math.cos(angle);
      const wave = phase - t * 6.8;
      const offset = length * (0.008 + 0.14 * t ** 2.6) * strength * Math.sin(wave);
      const fold = 0.13 + 0.09 * Math.sin(time * 2.7 + t * 6) + 0.23 * speed;
      put(i, spine[i].x + nx * offset, spine[i].y + ny * offset, nx, ny, fold);
    }
  }

  return { head, length, swim, pose };
}
