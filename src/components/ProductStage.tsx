"use client";

import { useEffect, useRef } from "react";
import { clamp01, ease, later, mix, onTick, smooth } from "@/lib/loop";
import type { Finish, Pose } from "@/lib/product";

/**
 * One 3D earbud case travels down the page: it frames "Who we are", rides the
 * free space of the services column, changing with each service, and comes
 * back open beside the contact form.
 */
const FINISH: Record<string, Finish> = {
  black: { color: "#0c0c12", metal: 0.35, rough: 0.3 },
  gold: { color: "#b98a57", metal: 0.92, rough: 0.27 },
  violet: { color: "#8062dc", metal: 0.25, rough: 0.3 },
  pearl: { color: "#e6e1f0", metal: 0.12, rough: 0.3 },
  coral: { color: "#f07f79", metal: 0.4, rough: 0.3 },
  blue: { color: "#0a4f9c", metal: 0.6, rough: 0.27 },
};
// One pose per service row, in page order.
const SERVICE = [
  { finish: FINISH.black, open: 0, rise: 0, yaw: -0.45, pitch: 0.2 },
  { finish: FINISH.black, open: 1, rise: 1, yaw: 0.42, pitch: 0.34 },
  { finish: FINISH.gold, open: 0, rise: 0, yaw: -0.6, pitch: 0.12 },
  { finish: FINISH.violet, open: 0.85, rise: 0.15, yaw: 0.5, pitch: 0.42 },
  { finish: FINISH.pearl, open: 0, rise: 0, yaw: -0.4, pitch: 0.24 },
  { finish: FINISH.blue, open: 1, rise: 0.75, yaw: 0.4, pitch: 0.36 },
];

export function ProductStage() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stopped = false;
    let clean = () => {};

    const start = async () => {
      const { createProduct } = await import("@/lib/product");
      if (stopped) return;
      const size = innerWidth < 1024 ? 460 : 760;
      const root = document.documentElement;
      let product: Awaited<ReturnType<typeof createProduct>>;
      try {
        product = await createProduct(canvas, size, Math.min(devicePixelRatio || 1, 1.75));
      } catch {
        return; // The photo stays in its place without WebGL.
      }
      if (stopped) return product.dispose();
      canvas.style.width = canvas.style.height = `${size}px`;
      root.classList.add("stage-ready");

      const find = (q: string) => document.querySelector<HTMLElement>(q);
      const photo = find(".about-photo-left");
      const slot = find(".about-stage-slot");
      const intro = find(".services-intro");
      const beyond = find(".services-beyond");
      const services = find("#services");
      const aside = find(".contact-aside");
      const about = find("#who-we-are");
      const cards = [...document.querySelectorAll<HTMLElement>(".service-card")];
      const now = { open: 0, rise: 0, yaw: -0.5, pitch: 0.16, spin: 0 };
      let shown = false;

      const off = onTick((v) => {
        const wide = v.w >= 1200;
        const frame = (v.w >= 1024 ? photo : slot)?.getBoundingClientRect();
        const lead = about?.getBoundingClientRect();
        if (!frame || !lead) return;

        let x = frame.left + frame.width / 2;
        let y = frame.top + frame.height / 2;
        const card = v.w >= 1024;
        let scale = card ? Math.min(150, frame.width * 0.47) : Math.min(104, v.w * 0.27);
        let panel = card ? 1 : 0;
        let goal = { finish: FINISH.black, ...{ open: smooth((v.h * 0.62 - y) / (v.h * 0.34)), rise: 0, yaw: -0.5, pitch: 0.22 } };
        goal.rise = goal.open * 0.55;

        if (wide && intro && beyond && services) {
          const top = intro.getBoundingClientRect();
          const foot = beyond.getBoundingClientRect();
          // Free space under the button; it closes as the section ends.
          const floor = Math.min(v.h, services.getBoundingClientRect().bottom);
          const space = Math.max(0, floor - foot.bottom);
          const size = Math.min(128, space * 0.34);
          // Leave the frame as it scrolls off and settle in the column.
          const go = smooth((v.h * 0.34 - lead.top - lead.height * 0.42) / (v.h * 0.5));
          x = mix(x, top.left + Math.min(170, top.width * 0.42), go);
          y = mix(y, foot.bottom + space * 0.54, go);
          scale = mix(scale, size, go);
          panel *= 1 - smooth(go * 2.6);
          if (go > 0.45) {
            let nearest = 0;
            let best = Infinity;
            cards.forEach((el, i) => {
              const box = el.getBoundingClientRect();
              const d = Math.abs(box.top + box.height / 2 - v.h * 0.5);
              if (d < best) {
                best = d;
                nearest = i;
              }
            });
            goal = { ...(SERVICE[nearest] ?? SERVICE[0]) };
          } else if (go > 0) {
            goal.open *= 1 - go * 2.2;
            goal.rise *= 1 - go * 2.2;
          }
        }
        if (wide && aside) {
          const box = aside.getBoundingClientRect();
          if (box.top < v.h) {
            x = box.left + Math.min(210, box.width * 0.44);
            y = box.top + 150 + (box.height - 150) * 0.52;
            scale = Math.min(138, (box.height - 150) * 0.36);
            panel = 0;
            goal = { finish: FINISH.violet, open: 1, rise: 0.65 + 0.35 * clamp01((v.h - box.top) / v.h), yaw: 0.35, pitch: 0.3 };
          }
        }

        const reach = scale * 2.1;
        const visible = y > -reach && y < v.h + reach && scale > 4;
        if (!visible) {
          if (shown) later(() => { canvas.style.visibility = "hidden"; });
          shown = false;
          return;
        }
        const k = shown ? ease(230) : 1;
        now.open = mix(now.open, clamp01(goal.open), k);
        now.rise = mix(now.rise, clamp01(goal.rise), k);
        now.yaw = mix(now.yaw, goal.yaw, k);
        now.pitch = mix(now.pitch, goal.pitch, k);
        now.spin = mix(now.spin, v.speed * 0.9, ease(180));

        // Face the light: the case turns toward the cursor from anywhere.
        const lx = Math.max(-1.4, Math.min(1.4, (v.x - x) / (v.w * 0.42)));
        const ly = Math.max(-1.4, Math.min(1.4, (v.y - y) / (v.h * 0.5)));
        const near = 1 - clamp01(Math.hypot(v.x - x, v.y - y) / 720);
        const pose: Pose = {
          yaw: now.yaw + lx * 0.5 + now.spin,
          pitch: now.pitch + ly * 0.24,
          roll: 0.05 * Math.sin(v.time * 0.7) - now.spin * 0.22,
          scale,
          open: now.open,
          rise: now.rise,
          panel,
          panelW: frame.width,
          panelH: frame.height,
          panelYaw: lx * 0.16 + 0.12,
          lx,
          ly,
          power: (0.35 + near * 1.5) * v.energy,
          finish: goal.finish,
        };
        product.render(pose, shown ? ease(260) : 1, v.time);
        const bob = Math.sin(v.time * 0.9) * 5;
        const place = `translate3d(${(x - size / 2).toFixed(1)}px,${(y - size / 2 + bob * (1 - panel)).toFixed(1)}px,0)`;
        later(() => {
          canvas.style.transform = place;
          canvas.style.visibility = "visible";
        });
        shown = true;
      });

      const lost = (event: Event) => {
        event.preventDefault();
        off();
        canvas.style.visibility = "hidden";
        root.classList.remove("stage-ready");
      };
      canvas.addEventListener("webglcontextlost", lost);
      clean = () => {
        off();
        canvas.removeEventListener("webglcontextlost", lost);
        root.classList.remove("stage-ready");
        product.dispose();
      };
    };

    // Let the film start first; the case is only needed after a scroll.
    let begun = false;
    const begin = () => {
      if (begun) return;
      begun = true;
      void start();
    };
    const timer = window.setTimeout(begin, 900);
    addEventListener("scroll", begin, { once: true, passive: true });
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      removeEventListener("scroll", begin);
      clean();
    };
  }, []);

  return <canvas ref={ref} className="product-stage" aria-hidden="true" />;
}
