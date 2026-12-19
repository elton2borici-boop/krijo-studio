import { CircleGeometry, Mesh, MeshBasicMaterial, OrthographicCamera, Scene, Vector4, WebGLRenderer } from "three";
import { koiMesh, rippleMesh } from "./koi/render";
import { createSwimmer, type Lure } from "./koi/swim";

/** The two server-rendered images stay visible until the first successful
 * frame, and double as the fallback if WebGL is unavailable or lost. */
export function mountCreatures(
  host: HTMLElement,
  images: HTMLImageElement[],
  onReadyChange: (ready: boolean) => void
) {
  const hero = host.closest("section")!;
  const text = hero.querySelector<HTMLElement>(".hero-copy")!;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, powerPreference: "low-power" });
  if (!context) return;
  const lost = () => context.isContextLost();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new Scene();
  const camera = new OrthographicCamera(0, 1, 0, 1, 0.1, 10);
  camera.position.z = 1;
  const copy = new Vector4();
  const skins = images.map((image) => koiMesh(image, copy));
  const ripples = Array.from({ length: 6 }, rippleMesh);
  for (const item of [...skins, ...ripples]) scene.add(item.mesh);
  const pellet = new Mesh(new CircleGeometry(3, 20), new MeshBasicMaterial({ color: 0xffb65d }));
  scene.add(pellet);
  host.append(canvas);

  let swimmers: ReturnType<typeof createSwimmer>[] = [];
  let time = 0;
  let last = 0;
  let nextRing = 0;
  let wakeAt = 0;
  let wakeIndex = 0;
  let lure: Lure | null = null;
  let until = 0;
  let needsFirstFrame = true;

  function resize() {
    const { width, height, left, top } = host.getBoundingClientRect();
    if (!width || !height) return;
    if (camera.right !== width || camera.bottom !== height) {
      renderer.setSize(width, height, false);
      camera.right = width;
      camera.bottom = height;
      camera.updateProjectionMatrix();
      swimmers = [createSwimmer(width, height, false), createSwimmer(width, height, true)];
      time = wakeAt = 0;
      for (const ring of ripples) ring.reset();
      lure = null;
    }
    const box = text.getBoundingClientRect();
    copy.set(box.left - left + box.width / 2, box.top - top + box.height / 2, box.width / 2, box.height / 2);
    render();
  }

  function attract(event: MouseEvent, food: boolean) {
    if (paused || needsFirstFrame || (event.target instanceof Element && event.target.closest("button, a"))) return;
    if (!food && lure?.food) return;
    const box = host.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    lure = { x, y, food };
    until = time + (food ? 4 : 1.6);
    if (food) {
      pellet.position.set(x, y, 0.1);
      ripples[nextRing++ % ripples.length].start(x, y, time, 112, 1);
    }
  }
  function move(event: PointerEvent) {
    if (!reduced.matches && event.pointerType === "mouse" && (event.movementX || event.movementY)) attract(event, false);
  }
  function feed(event: MouseEvent) {
    if (event.detail && !window.getSelection()?.toString()) attract(event, true);
  }

  function render() {
    if (!swimmers.length || lost()) return;
    swimmers.forEach((fish, i) => skins[i].draw(fish, time));
    pellet.visible = !!lure?.food;
    for (const ring of ripples) ring.draw(time);
    renderer.render(scene, camera);
    if (needsFirstFrame && !lost()) {
      needsFirstFrame = false;
      onReadyChange(true);
    }
  }

  let raf = 0;
  let visible = false;
  let paused = false;
  function frame(ms: number) {
    raf = requestAnimationFrame(frame);
    if (ms - last < 1000 / 60 - 1 || !swimmers.length) return;
    const dt = Math.min(0.05, (ms - last) / 1000) * (reduced.matches && !lure ? 0.28 : 1);
    last = ms;
    time += dt;
    if (time > until) lure = null;
    swimmers.forEach((fish, i) => {
      fish.swim(dt, time, lure, swimmers[1 - i].head);
      const { x, y } = fish.head;
      if (lure?.food && Math.hypot(lure.x - x, lure.y - y) < fish.length * 0.075) {
        ripples[nextRing++ % ripples.length].start(x, y, time, 56, 0.9);
        lure = null;
      }
    });
    if (time >= wakeAt) {
      const fish = swimmers[wakeIndex++ % swimmers.length];
      ripples[nextRing++ % ripples.length].start(fish.head.x, fish.head.y, time, fish.length * 0.38, 0.64);
      wakeAt = time + 1.8;
    }
    render();
  }

  function sync() {
    cancelAnimationFrame(raf);
    if (lost()) {
      needsFirstFrame = true;
      onReadyChange(false);
      return;
    }
    if (!visible || document.hidden) return;
    if (paused) {
      // Restore the frozen pose and its resume control without advancing time.
      if (needsFirstFrame) render();
      return;
    }
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const sizing = new ResizeObserver(resize);
  sizing.observe(host);
  sizing.observe(text);
  visibility.observe(host);
  document.addEventListener("visibilitychange", sync);
  canvas.addEventListener("webglcontextlost", sync);
  canvas.addEventListener("webglcontextrestored", sync);
  hero.addEventListener("pointermove", move);
  hero.addEventListener("click", feed);

  return {
    pause(value: boolean) {
      paused = value;
      sync();
    },
    dispose() {
      cancelAnimationFrame(raf);
      sizing.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("webglcontextlost", sync);
      canvas.removeEventListener("webglcontextrestored", sync);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("click", feed);
      for (const item of [...skins, ...ripples]) item.dispose();
      pellet.geometry.dispose();
      pellet.material.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
