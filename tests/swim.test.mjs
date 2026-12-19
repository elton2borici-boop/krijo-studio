import assert from "node:assert/strict";
import test from "node:test";
import { createSwimmer, SEGMENTS } from "../src/components/sections/koi/swim.ts";

// Sizes include the hero's padding. Count the body, not the translucent
// tail, outside the central text block over multiple complete circuits.
for (const [width, height, copyHeight] of [
  [320, 704, 270],
  [390, 794, 260],
  [768, 850, 320],
  [1440, 846, 390],
]) {
  test(`at least one koi stays visible at ${width}px`, () => {
    const pair = [false, true].map((second) => createSwimmer(width, height, second));
    for (let frame = 0; frame < 3600; frame++) {
      const time = frame / 30;
      let visible = 0;
      pair.forEach((fish, i) => {
        fish.swim(1 / 30, time, null, pair[1 - i].head);
        fish.pose(time, (segment, x, y) => {
          if (segment >= SEGMENTS * 0.75 || x <= 0 || x >= width || y <= 0 || y >= height) return;
          if (Math.abs(y - height * 0.52) > copyHeight / 2 + 20 ||
              Math.abs(x - width / 2) > Math.min(width * 0.48, 360)) visible++;
        });
      });
      assert.ok(visible >= 10, `Both fish disappeared at ${time}s`);
    }
  });
}

test("food attracts the koi without a jump or a folded spine", () => {
  const fish = createSwimmer(1440, 846, false);
  const food = { x: 940, y: 610, food: true };
  for (let frame = 0; frame < 240; frame++) {
    const time = frame / 60;
    const { x, y } = fish.head;
    fish.swim(1 / 60, time, food, { x: 0, y: 0 });
    assert.ok(Math.hypot(fish.head.x - x, fish.head.y - y) < fish.length * 0.03);
    let prev;
    fish.pose(time, (i, x, y) => {
      if (i) {
        const gap = Math.hypot(x - prev.x, y - prev.y);
        assert.ok(gap > 0 && gap < 2 * fish.length / SEGMENTS);
      }
      prev = { x, y };
    });
    if (Math.hypot(fish.head.x - food.x, fish.head.y - food.y) < fish.length * 0.075) return;
  }
  assert.fail("The pellet expired before the fish arrived");
});
