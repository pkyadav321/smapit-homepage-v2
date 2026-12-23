import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/**
 * One clock for the whole page. Smooth scrolling, the pointer light and every
 * canvas read the same values in the same frame, so nothing drifts apart.
 */
export const view = {
  /** Eased light position in viewport pixels. */
  x: 0,
  y: 0,
  /** 0 when the pointer has left the page, 1 when the light is on. */
  energy: 0,
  scroll: 0,
  /** Eased scroll speed, roughly -1 to 1. */
  speed: 0,
  w: 1,
  h: 1,
  time: 0,
  dt: 16,
};

type Tick = (v: typeof view) => void;
const ticks = new Set<Tick>();
const writes: (() => void)[] = [];
let lenis: Lenis | null = null;

/** Queue a style change until every tick has measured, so layout runs once. */
export function later(fn: () => void) {
  writes.push(fn);
}

export function onTick(fn: Tick) {
  ticks.add(fn);
  return () => {
    ticks.delete(fn);
  };
}

export const ease = (ms: number) => 1 - Math.exp(-view.dt / ms);
export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
export const smooth = (n: number) => {
  const t = clamp01(n);
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function glideTo(top: number) {
  if (lenis) lenis.scrollTo(top, { duration: 1.4 });
  else window.scrollTo({ top, behavior: "auto" });
}

export function startLoop() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let px = innerWidth * 0.5;
  let py = innerHeight * 0.4;
  let mouse = false;
  let inside = true;
  view.x = px;
  view.y = py;

  const overlays = ".menu-overlay,.lens-dialog,.film-modal,dialog,.end-menu";
  const syncLenis = () => {
    lenis?.destroy();
    lenis = reduced.matches
      ? null
      : new Lenis({
          lerp: 0.105,
          anchors: { duration: 1.4 },
          prevent: (node) => Boolean(node.closest?.(overlays)),
        });
    lenis?.on("scroll", ScrollTrigger.update);
  };
  syncLenis();

  const measure = () => {
    view.w = document.documentElement.clientWidth;
    view.h = innerHeight;
  };
  measure();

  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mouse = inside = true;
    px = e.clientX;
    py = e.clientY;
  };
  const leave = () => {
    inside = false;
  };

  const tick = (time: number, delta: number) => {
    view.time = time;
    view.dt = Math.min(64, delta);
    if (lenis) {
      const locked =
        document.documentElement.classList.contains("smp-menu-lock") ||
        Boolean(document.querySelector(".lens-dialog,.film-modal"));
      if (locked && !lenis.isStopped) lenis.stop();
      if (!locked && lenis.isStopped) lenis.start();
      lenis.raf(time * 1000);
    }
    const previous = view.scroll;
    view.scroll = scrollY;
    const raw = Math.max(-1, Math.min(1, (view.scroll - previous) / view.dt / 3.2));
    view.speed += (raw - view.speed) * ease(130);
    if (Math.abs(view.speed) < 0.0005) view.speed = 0;

    // Without a mouse the light drifts across the page as it scrolls.
    if (!mouse) {
      px = view.w * (0.5 + 0.34 * Math.sin(view.scroll * 0.0026 + time * 0.35));
      py = view.h * (0.45 + 0.12 * Math.cos(time * 0.27));
    }
    const k = ease(135);
    view.x += (px - view.x) * k;
    view.y += (py - view.y) * k;
    view.energy += ((inside ? 1 : 0) - view.energy) * ease(260);
    ticks.forEach((fn) => fn(view));
    for (const write of writes) write();
    writes.length = 0;
  };

  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(tick);
  addEventListener("pointermove", move, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  addEventListener("resize", measure);
  reduced.addEventListener("change", syncLenis);

  return () => {
    gsap.ticker.remove(tick);
    removeEventListener("pointermove", move);
    document.documentElement.removeEventListener("pointerleave", leave);
    removeEventListener("resize", measure);
    reduced.removeEventListener("change", syncLenis);
    lenis?.destroy();
    lenis = null;
  };
}
