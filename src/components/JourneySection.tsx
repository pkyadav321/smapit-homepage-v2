"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { withBasePath } from "@/config/assets";
import { CONTENT } from "@/config/content";
import { glideTo, smooth } from "@/lib/loop";

const FRAMES = 336;
/** The film frame where each step begins. */
const STARTS = [0, 58, 108, 146, 204, 246];
/** The frame a click on a step lands on. */
const STOPS = [34, 92, 134, 190, 232, 312];
/** The first step that fills the whole picture. */
const SCENE = 3;

/**
 * A film that only the scroll can play. Each scroll position is one frame, so
 * it stops when the page stops and runs backwards on the way up.
 */
export function JourneySection() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = stage.current!;
    const picture = canvas.current!;
    const pen = picture.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = innerWidth < 900 ? 720 : 1280;
    const url = (i: number) => withBasePath(`/assets/film/${size}/${String(i).padStart(3, "0")}.webp`);
    picture.width = size;
    picture.height = (size * 9) / 16;

    const files: (Blob | undefined)[] = [];
    const ready = new Map<number, ImageBitmap>();
    const opening = new Set<number>();
    let want = still ? FRAMES - 1 : 0;
    let shown = -1;
    let way = 1;
    let gone = false;

    const draw = () => {
      let best = -1;
      for (const i of ready.keys()) if (best < 0 || Math.abs(i - want) < Math.abs(best - want)) best = i;
      if (best < 0 || best === shown) return;
      shown = best;
      pen.clearRect(0, 0, picture.width, picture.height);
      pen.drawImage(ready.get(best)!, 0, 0, picture.width, picture.height);
      picture.dataset.frame = String(best);
    };
    const open = async (i: number) => {
      opening.add(i);
      const bitmap = await createImageBitmap(files[i]!).catch(() => null);
      opening.delete(i);
      if (!bitmap) {
        files[i] = undefined;
        return;
      }
      if (gone) return bitmap.close();
      ready.set(i, bitmap);
      // Keep only the pictures around the current one, so memory stays small.
      if (ready.size > 44) {
        const far = [...ready.keys()].sort((a, b) => Math.abs(b - want) - Math.abs(a - want))[0];
        ready.get(far)!.close();
        ready.delete(far);
      }
      draw();
    };
    // Only a few pictures open at once, and each free slot takes the one needed
    // most right now, so a fast scroll never waits for pictures it has passed.
    const pick = () => {
      const free = (i: number) => files[i] && !ready.has(i) && !opening.has(i);
      if (free(want)) return want;
      // Until every file is here, the closest one that has arrived.
      if (!files[want])
        for (let k = 1; k < 32; k++) {
          const i = files[want + k * way] ? want + k * way : want - k * way;
          if (files[i]) {
            if (free(i)) return i;
            break;
          }
        }
      for (let k = 1; k < 13; k++) if (free(want + k * way)) return want + k * way;
      for (let k = 1; k < 5; k++) if (free(want - k * way)) return want - k * way;
      return -1;
    };
    const near = () => {
      while (!gone && opening.size < 4) {
        const i = pick();
        if (i < 0) return;
        open(i).then(near);
      }
    };
    const show = (p: number) => {
      const next = Math.round(p * (FRAMES - 1));
      if (next !== want) way = next > want ? 1 : -1;
      want = next;
      const step = STARTS.filter((f) => want >= f).length - 1;
      if (root.dataset.step !== String(step)) {
        root.dataset.step = String(step);
        root.toggleAttribute("data-scene", step >= SCENE);
      }
      // The product stands right of the words, then the camera brings it to the middle.
      root.style.setProperty("--side", (1 - smooth((want - 116) / 36)).toFixed(3));
      root.style.setProperty("--solid", smooth((want - 126) / 14).toFixed(3));
      near();
      draw();
    };

    // Every 16th frame first, then the gaps, so the film works early and sharpens.
    const load = async () => {
      const order: number[] = [];
      for (const gap of [16, 8, 4, 2, 1]) for (let i = 0; i < FRAMES; i += gap) if (!order.includes(i)) order.push(i);
      if (still) order.splice(0, order.length, FRAMES - 1);
      const worker = async () => {
        for (let i = order.shift(); i !== undefined && !gone; i = order.shift()) {
          const file = await fetch(url(i)).then((r) => (r.ok ? r.blob() : undefined), () => undefined);
          files[i] = file;
          if (Math.abs(i - want) < 20) near();
        }
      };
      await Promise.all(Array.from({ length: 8 }, worker));
    };
    const soon = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        soon.disconnect();
        load();
      },
      { rootMargin: "300% 0px" },
    );
    soon.observe(root.parentElement!);
    if (still) {
      show(1);
      return () => {
        gone = true;
        soon.disconnect();
      };
    }
    const run = ScrollTrigger.create({
      trigger: root.parentElement!,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => show(self.progress),
      onRefresh: (self) => show(self.progress),
    });
    return () => {
      gone = true;
      soon.disconnect();
      run.kill();
      ready.forEach((b) => b.close());
    };
  }, []);

  const jump = (i: number) => {
    const el = track.current!;
    glideTo(scrollY + el.getBoundingClientRect().top + ((el.offsetHeight - innerHeight) * STOPS[i]) / (FRAMES - 1));
  };

  const { title, alt, steps } = CONTENT.journey;
  return (
    <section id="new-way" className="journey" aria-label={title}>
      <div ref={track} className="journey-track">
        <div ref={stage} className="journey-stage" data-step="0">
          <canvas ref={canvas} className="journey-film" role="img" aria-label={alt} />
          <div className="journey-words">
            {steps.map((step, i) => (
              <div key={step.name} data-index={i}>
                <h3>{step.name}</h3>
                <p>{step.body}</p>
              </div>
            ))}
          </div>
          <div className="journey-steps">
            {steps.map((step, i) => (
              <button key={step.name} type="button" data-index={i} onClick={() => jump(i)}>
                {step.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
