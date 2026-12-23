"use client";

import { useEffect } from "react";
import { startLoop } from "@/lib/loop";
import { Atmosphere } from "./Atmosphere";
import { ProductStage } from "./ProductStage";

/** Buttons lean toward the pointer; rows pass it to their own soft light. */
const MAGNETS = ".studio-cta,.project-button,.why-cta,.contact-submit,.service-go,.sw-open,.sw-film,.ask-launch";
const ROWS = ".faq-item,.why-row,.creative-story-nav button";

/**
 * Browsers build the graphics code for a new effect the first time they paint
 * it, which can stall a scroll. Paint each effect once, invisibly, while the
 * film plays.
 */
function rehearse() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  let copy: HTMLElement | null = null;
  const clean = () => {
    copy?.remove();
    copy = null;
  };
  const begin = window.setTimeout(() => {
    copy = document.createElement("div");
    copy.className = "rehearsal";
    copy.setAttribute("aria-hidden", "true");
    copy.inert = true;
    for (const query of [".about-heading", ".services-intro .lamp", ".service-title", ".creative-intro .lamp", ".creative-chapter h3", ".sw-title", ".testimonials-heading", ".contact-heading", ".about-photo-right", ".creative-canvas"]) {
      const source = document.querySelector<HTMLElement>(query);
      if (!source) continue;
      const el = source.cloneNode(true) as HTMLElement;
      el.removeAttribute("id");
      if (el.matches(".lamp")) {
        // The size of a blur decides how it is drawn, so rehearse at real size.
        const real = getComputedStyle(source);
        el.style.fontSize = real.fontSize;
        el.style.lineHeight = real.lineHeight;
        el.style.width = `${source.offsetWidth}px`;
      }
      copy.append(el);
    }
    document.querySelector("main")?.append(copy);
  }, 500);
  const end = window.setTimeout(clean, 2300);
  return () => {
    window.clearTimeout(begin);
    window.clearTimeout(end);
    clean();
  };
}

export function Motion() {
  useEffect(() => {
    const stop = startLoop();
    const settle = rehearse();
    const desktop = matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
    let current: HTMLElement | null = null;
    const clear = () => {
      if (!current) return;
      current.removeAttribute("data-lit");
      for (const name of ["--dx", "--dy"]) current.style.removeProperty(name);
      current = null;
    };
    const move = (event: PointerEvent) => {
      if (!desktop.matches || event.pointerType !== "mouse") return;
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(`${MAGNETS},${ROWS}`) : null;
      if (target !== current) clear();
      current = target;
      if (!target) return;
      const box = target.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      target.style.setProperty("--mx", `${x.toFixed(1)}px`);
      target.style.setProperty("--my", `${y.toFixed(1)}px`);
      target.style.setProperty("--dx", `${((x / box.width - 0.5) * 12).toFixed(2)}px`);
      target.style.setProperty("--dy", `${((y / box.height - 0.5) * 9).toFixed(2)}px`);
      target.dataset.lit = "true";
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", clear);
    return () => {
      stop();
      settle();
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", clear);
    };
  }, []);
  return (
    <>
      <Atmosphere />
      <ProductStage />
    </>
  );
}
