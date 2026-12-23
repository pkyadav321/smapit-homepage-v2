"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ASSETS } from "@/config/assets";
import { CONTENT } from "@/config/content";
import { ReelPlayer } from "./ReelPlayer";
import { SectionMark } from "./SectionMark";

gsap.registerPlugin(ScrollTrigger);

export function ShowreelSection() {
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const maskRef = useRef<HTMLDivElement | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const scene = sceneRef.current;
    const grid = gridRef.current;
    if (!scene || !grid) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        grid,
        { scale: 3 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: scene,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        }
      );

      if (maskRef.current) {
        gsap.fromTo(
          maskRef.current,
          { opacity: 0.72 },
          {
            opacity: 0.16,
            ease: "none",
            scrollTrigger: {
              trigger: scene,
              start: "top top",
              end: "center top",
              scrub: true,
            },
          }
        );
      }
    }, scene);

    const videos = grid.querySelectorAll("video");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const syncVideos = () => videos.forEach(video => {
      if (visible && !motion.matches && !document.hidden) video.play().catch(() => {});
      else video.pause();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncVideos();
    }, { rootMargin: "180px" });
    observer.observe(scene);
    motion.addEventListener("change", syncVideos);
    document.addEventListener("visibilitychange", syncVideos);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", syncVideos);
      document.removeEventListener("visibilitychange", syncVideos);
      ctx.revert();
    };
  }, []);

  const rows = [
    ASSETS.showreel.tiles.slice(0, 3),
    ASSETS.showreel.tiles.slice(3, 6),
    ASSETS.showreel.tiles.slice(6, 9),
  ];

  return (
    <section id="showreel" className="showreel">
      <div className="showreel-guides" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <div className="showreel-intro">
        <div className="showreel-counter">
          <div className="showreel-label">
            <SectionMark variant="bars" />
            <span className="section-label-text">{CONTENT.showreel.label}</span>
          </div>
          <p className="showreel-description">{CONTENT.showreel.subcopy}</p>
        </div>

        <div className="showreel-heading-group">
          <h2>{CONTENT.showreel.title}</h2>
          <span className="showreel-year">{CONTENT.showreel.year}</span>
        </div>
      </div>

      <div ref={sceneRef} className="showreel-scene">
        <div className="showreel-pin">
          <div ref={gridRef} className="showreel-grid">
            {rows.map((row, rIdx) => (
              <div
                key={rIdx}
                className={`showreel-row${rIdx === 1 ? " is-middle" : ""}`}
              >
                {row.map((tile, cIdx) => {
                  const isCenter = "isCenter" in tile && tile.isCenter;
                  return (
                    <div key={`${rIdx}-${cIdx}`} className="showreel-cell">
                      <video muted loop playsInline preload="none"
                        poster={tile.widePoster} aria-hidden="true">
                        <source media="(max-aspect-ratio: 1/1)" src={tile.tall} />
                        <source src={tile.wide} />
                      </video>
                      {isCenter && (
                        <div className="showreel-meta">
                          <span>{CONTENT.showreel.year}</span>
                          <span className="showreel-duration">{CONTENT.showreel.duration}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          <div ref={maskRef} className="showreel-mask" aria-hidden="true" />

          <div className="showreel-overlay">
            <p className="showreel-overlay-title">{CONTENT.showreel.overlayTitle}</p>
            <button
              type="button"
              className="showreel-play"
              aria-label="Play Smapit showreel"
              onClick={() => setModalOpen(true)}
            >
              <svg width="16" height="18" viewBox="0 0 16 18" fill="none" aria-hidden="true">
                <path d="M2 1.5L14.5 9L2 16.5V1.5Z" fill="currentColor" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {modalOpen && <ReelPlayer onClose={() => setModalOpen(false)} />}
    </section>
  );
}

