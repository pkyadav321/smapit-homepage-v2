"use client";

import { useEffect, useRef, useState } from "react";
import { ASSETS } from "@/config/assets";
import { CONTENT } from "@/config/content";

export function ClientsSection() {
  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const groupRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef(0);
  const pausedRef = useRef(false);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;

      const groupWidth = groupRef.current?.offsetWidth || 1;
      if (!pausedRef.current && !draggingRef.current && !prefersReduced) {
        offsetRef.current -= (dt / 1000) * 58;
      }

      if (offsetRef.current <= -groupWidth) {
        offsetRef.current += groupWidth;
      } else if (offsetRef.current > 0) {
        offsetRef.current -= groupWidth;
      }

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${offsetRef.current.toFixed(2)}px, 0, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    setDragging(true);
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = offsetRef.current;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    offsetRef.current = dragStartOffsetRef.current + dx;
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if capture already released
    }
  };

  return (
    <section id="clients" className="clients-section" aria-label="Clients">
      <div className="clients-grid" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <div
        className="ticker-window"
        data-dragging={dragging ? "true" : "false"}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div ref={trackRef} className="ticker-track">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              ref={dup === 0 ? groupRef : undefined}
              className="ticker-group"
              aria-hidden={dup === 1 ? "true" : undefined}
            >
              {ASSETS.clients.map((client) => (
                <div key={`${dup}-${client.name}`} className="client-mark">
                  <img
                    src={client.src}
                    alt={dup === 0 ? client.name : ""}
                    data-tone={client.tone !== "default" ? client.tone : undefined}
                    draggable={false}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="clients-motion"
        aria-label={paused ? CONTENT.clients.playLabel : CONTENT.clients.pauseLabel}
        aria-pressed={paused}
        onClick={() => setPaused((p) => !p)}
      >
        {paused ? "▶" : "❚❚"}
      </button>
    </section>
  );
}
