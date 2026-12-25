"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { withBasePath } from "@/config/assets";
import { CONTENT } from "@/config/content";
import { clamp01, glideTo, smooth } from "@/lib/loop";
import { Glow } from "./Glow";

const FRAMES = Array.from({ length: 10 }, (_, i) => withBasePath(`/assets/story/fryer-${i + 1}.webp`));
/** Where each panel arrives and leaves along the scroll. */
const SPANS = [
  [-1, 0.13],
  [0.19, 0.33],
  [0.39, 0.53],
  [0.59, 0.75],
  [0.81, 2],
] as const;
const FADE = 0.055;

/**
 * Two of our own renders hold the sides while the centre changes: first who we
 * are, then the story moves up into the same place.
 */
export function WhoWeAreSection() {
  const track = useRef<HTMLDivElement>(null);
  const fryer = useRef<HTMLCanvasElement>(null);
  const left = useRef<HTMLDivElement>(null);
  const right = useRef<HTMLDivElement>(null);
  const centre = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current!;
    const canvas = fryer.current!;
    const pen = canvas.getContext("2d")!;
    const panels = [...centre.current!.children] as HTMLElement[];
    const tabs = [...nav.current!.children] as HTMLElement[];
    const images: HTMLImageElement[] = [];
    let shown = -1;
    let wanted = 0;

    const draw = () => {
      // The closest frame that has arrived, so a slow line never shows a gap.
      let best = -1;
      images.forEach((image, i) => {
        if (image.complete && image.naturalWidth && (best < 0 || Math.abs(i - wanted) < Math.abs(best - wanted))) best = i;
      });
      if (best < 0 || best === shown) return;
      shown = best;
      pen.clearRect(0, 0, canvas.width, canvas.height);
      pen.drawImage(images[best], 0, 0, canvas.width, canvas.height);
    };
    const load = (i: number) => {
      const image = new Image();
      image.onload = draw;
      image.src = FRAMES[i];
      images[i] = image;
    };
    load(0);
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        for (let i = 1; i < FRAMES.length; i++) load(i);
      },
      { rootMargin: "120% 0px" }
    );
    near.observe(el);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => near.disconnect();

    const show = (p: number) => {
      panels.forEach((panel, i) => {
        const [from, to] = SPANS[i];
        const arrive = smooth((p - from + FADE) / FADE);
        const leave = smooth((p - to) / FADE);
        const on = arrive * (1 - leave);
        panel.style.opacity = on.toFixed(3);
        panel.style.transform = `translate3d(0,${((1 - arrive) * 90 - leave * 70).toFixed(1)}px,0)`;
        panel.style.visibility = on < 0.01 ? "hidden" : "visible";
      });
      const story = smooth((p - 0.33) / 0.05);
      nav.current!.style.opacity = story.toFixed(3);
      nav.current!.style.visibility = story < 0.01 ? "hidden" : "visible";
      tabs.forEach((tab, i) => {
        const start = 0.36 + i * 0.21;
        tab.style.setProperty("--fill", clamp01((p - start) / 0.2).toFixed(3));
        tab.toggleAttribute("data-on", p >= start && (i === 2 || p < start + 0.21));
      });
      // The basket opens for "how it works" and closes again for the campaign.
      const open = smooth((p - 0.5) / 0.14) * (1 - smooth((p - 0.76) / 0.12));
      wanted = Math.round(open * (FRAMES.length - 1));
      draw();
      left.current!.style.transform = `translate3d(0,${(26 - p * 52).toFixed(1)}px,0)`;
      right.current!.style.transform = `translate3d(0,${(34 - p * 68).toFixed(1)}px,0) rotate(${(-3 + p * 6).toFixed(2)}deg)`;
    };
    show(0);
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => show(self.progress),
      onRefresh: (self) => show(self.progress),
    });
    return () => {
      trigger.kill();
      near.disconnect();
    };
  }, []);

  const jump = (i: number) => {
    const el = track.current!;
    const top = scrollY + el.getBoundingClientRect().top;
    glideTo(top + (el.offsetHeight - innerHeight) * [0.46, 0.67, 0.95][i]);
  };

  const who = CONTENT.whoWeAre;
  const story = CONTENT.newWay;
  return (
    <section id="who-we-are" className="meet">
      <div ref={track} className="meet-track">
        <div className="meet-stage">
          <div ref={left} className="meet-product is-left">
            <canvas ref={fryer} width={920} height={1000} role="img" aria-label="Air fryer, 3D render by Smapit" />
          </div>
          <div ref={right} className="meet-product is-right">
            <img src={withBasePath("/assets/story/bottle.webp")} alt="Shaker bottle, 3D render by Smapit" width={620} height={1685} />
          </div>

          <div ref={centre} className="meet-centre">
            <div className="meet-panel">
              <Glow>
                <span className="meet-line">{who.line1}</span>
                <span className="meet-line">{who.line2}</span>
              </Glow>
              <p>{who.body}</p>
            </div>
            <div className="meet-panel">
              <Glow>
                <span className="meet-line">{story.headingBright}</span>
                <span className="meet-line">{story.headingMuted}</span>
              </Glow>
              <p>{story.footerLeft}</p>
            </div>
            {story.steps.map((step) => (
              <div key={step.num} className="meet-panel">
                <Glow as="h3">{step.title}</Glow>
                <p>{step.body}</p>
              </div>
            ))}
          </div>

          <div ref={nav} className="meet-nav">
            {story.steps.map((step, i) => (
              <button key={step.num} type="button" onClick={() => jump(i)}>
                {step.tabLabel}
                <i aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
