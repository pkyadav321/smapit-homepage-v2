"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { later, onTick, smooth } from "@/lib/loop";

/**
 * Heading lit by the page light. The same light passes over every heading, so
 * it spreads across neighbouring letters instead of switching on per element.
 * `text` replaces the children in the two light layers when they hold a link.
 */
export function Glow({
  as,
  children,
  text,
  ...rest
}: {
  as?: ElementType;
  children: ReactNode;
  text?: ReactNode;
  className?: string;
  id?: string;
}) {
  const Tag = (as ?? "h2") as ElementType;
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Still glossy, just not moving.
      el.style.setProperty("--on", "1");
      el.toggleAttribute("data-on", true);
      return;
    }
    // Headings that focus in on scroll light up once they are sharp; blurring
    // and lighting the same letters together is what makes a scroll stutter.
    const arrives = getComputedStyle(el.parentElement!).animationName !== "none";
    let visible = false;
    let last = "";
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      // Out of sight the liquid stops, so it costs nothing.
      if (!visible) {
        last = "";
        el.removeAttribute("data-on");
      }
    });
    io.observe(el);
    const off = onTick((v) => {
      if (!visible) return;
      const box = el.getBoundingClientRect();
      const x = v.x - box.left;
      const y = v.y - box.top;
      const away = Math.hypot(
        Math.max(0, -x, x - box.width),
        Math.max(0, -y, y - box.height)
      );
      const reach = Math.max(185, Math.min(340, v.w * 0.25));
      const settled = arrives ? smooth((v.h * 0.68 - box.top) / (v.h * 0.12)) : 1;
      const lit = smooth(1 - away / reach) * v.energy;
      // Far from the cursor only the resting glow shows, so its place is moot.
      const next = `${lit < 0.002 ? "" : `${x.toFixed(1)}|${y.toFixed(1)}|`}${lit.toFixed(3)}|${settled.toFixed(3)}`;
      if (next === last) return;
      last = next;
      later(() => {
        el.style.setProperty("--lx", `${x.toFixed(1)}px`);
        el.style.setProperty("--ly", `${y.toFixed(1)}px`);
        el.style.setProperty("--lit", lit.toFixed(3));
        el.style.setProperty("--on", settled.toFixed(3));
        el.toggleAttribute("data-on", settled > 0.002);
      });
    });
    return () => {
      io.disconnect();
      off();
    };
  }, []);

  const { className, ...props } = rest;
  return (
    <Tag className={`lamp${className ? ` ${className}` : ""}`} {...props}>
      <span ref={ref} className="lamp-box">
        <span className="lamp-bloom" aria-hidden="true">{text ?? children}</span>
        <span className="lamp-bloom is-warm" aria-hidden="true">{text ?? children}</span>
        <span className="lamp-bloom is-cool" aria-hidden="true">{text ?? children}</span>
        <span className="lamp-rim" aria-hidden="true">{text ?? children}</span>
        <span className="lamp-ink">{children}</span>
        <span className="lamp-lit" aria-hidden="true">{text ?? children}</span>
      </span>
    </Tag>
  );
}
