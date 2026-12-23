"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CONTENT } from "@/config/content";
import { ease, glideTo, later, onTick } from "@/lib/loop";
import { Glow } from "./Glow";
import { SectionMark } from "./SectionMark";

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function SelectedWorkSection() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeFilmId, setActiveFilmId] = useState<string | null>(null);

  const sw = CONTENT.selectedWork;
  const slideCount = sw.slides.length;

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          setProgress(p);
          const idx = Math.min(slideCount - 1, Math.floor(p * slideCount));
          setActiveSlide(idx);
        },
      });
    }, track);

    return () => ctx.revert();
  }, [slideCount]);

  // Picture and copy sit at different depths: the cursor moves them apart, and
  // each slide settles back as the next one arrives.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const media = [...track.querySelectorAll<HTMLElement>(".sw-media")];
    const copy = [...track.querySelectorAll<HTMLElement>(".sw-copy")];
    let x = 0;
    let y = 0;
    return onTick((v) => {
      const box = track.getBoundingClientRect();
      if (box.top > v.h || box.bottom < 0) return;
      const k = ease(170);
      x += ((v.x / v.w - 0.5) * 2 - x) * k;
      y += ((v.y / v.h - 0.5) * 2 - y) * k;
      const at = clamp01(-box.top / Math.max(1, box.height - v.h)) * media.length;
      later(() => media.forEach((el, i) => {
        const arrive = i === 0 ? 1 : clamp01((at - i + 0.15) / 0.25);
        const leave = clamp01((at - i - 0.85) / 0.25);
        const zoom = 1.06 + (1 - arrive) * 0.16 + leave * 0.05;
        el.style.transform = `translate3d(${(-x * v.w * 0.014).toFixed(2)}px,${(-y * v.h * 0.014 - leave * v.h * 0.02).toFixed(2)}px,0) scale(${zoom.toFixed(4)})`;
        copy[i].style.transform = `translate3d(${(x * 9).toFixed(2)}px,${(y * 6 + (1 - arrive) * 60 - leave * 70).toFixed(2)}px,0)`;
      }));
    });
  }, []);

  useEffect(() => {
    if (!activeFilmId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveFilmId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeFilmId]);

  const scrollToSlide = (idx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const targetFrac = slideCount > 1 ? (idx + 0.15) / slideCount : 0;
    glideTo(top + scrollable * clamp01(idx === 0 ? 0 : idx === slideCount - 1 ? 0.98 : targetFrac));
  };

  // Compute vertical clip-path reveal for slide idx >= 1
  const getReveal = (idx: number) => {
    if (idx === 0) return 1;
    const start = (idx - 0.15) / slideCount;
    const span = 0.25 / slideCount;
    return clamp01((progress - start) / span);
  };

  const getSlideClip = (idx: number) => {
    if (idx === 0) return "inset(0% 0 0 0)";
    const topPct = (1 - getReveal(idx)) * 100;
    return `inset(${topPct.toFixed(2)}% 0 0 0)`;
  };

  const getStepFill = (idx: number) => {
    const segStart = idx / slideCount;
    const segEnd = (idx + 1) / slideCount;
    return clamp01((progress - segStart) / (segEnd - segStart));
  };

  return (
    <section id="portfolio" className="sw" data-sw-pinned="true">
      <div className="sw-head">
        <p className="sw-label">
          <SectionMark variant="chevrons" />
          <span className="section-label-text">{sw.label}</span>
        </p>

        <div className="sw-head-row">
          <Glow>{sw.title}</Glow>
          <p>
            {sw.sideLine1}
            <br />
            {sw.sideLine2}
          </p>
        </div>
      </div>

      <div ref={trackRef} className="sw-track">
        <div className="sw-stage">
          {sw.slides.map((slide, idx) => (
            <article
              key={slide.num}
              className="sw-scene"
              // Fully under the next slide, or not open yet: its glow can rest.
              data-unseen={getReveal(idx) === 0 || (idx + 1 < slideCount && getReveal(idx + 1) === 1)}
              style={{
                zIndex: idx + 1,
                clipPath: getSlideClip(idx),
              }}
            >
              <div className="sw-media">
                {slide.mediaType === "video" && "videoSrc" in slide ? (
                  <video
                    src={slide.videoSrc}
                    poster={slide.imageSrc}
                    muted
                    loop
                    playsInline
                    autoPlay
                    preload="metadata"
                  />
                ) : (
                  <img src={slide.imageSrc} alt={slide.title} />
                )}
              </div>

              <div className="sw-shade" aria-hidden="true" />

              <div className="sw-copy">
                <div className="sw-client">
                  {slide.clientLogo ? (
                    <img src={slide.clientLogo} alt={slide.clientLabel} />
                  ) : (
                    <span>{slide.clientLabel}</span>
                  )}
                </div>

                <p className="sw-category">
                  <b>{slide.num}</b>
                  <span>{slide.category}</span>
                </p>

                <Glow as="h3" className="sw-title">{slide.title}</Glow>
                <p className="sw-line">{slide.description}</p>

                <div className="sw-actions">
                  <a
                    href={slide.ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sw-open"
                  >
                    {slide.ctaLabel} <span aria-hidden="true">↗</span>
                  </a>

                  <a
                    href={slide.filmWatchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sw-film"
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveFilmId(slide.filmYoutubeId);
                    }}
                  >
                    <i aria-hidden="true">
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path d="M2.2 1.2L8.8 5L2.2 8.8V1.2Z" fill="#fff" />
                      </svg>
                    </i>
                    <span>{sw.watchFilmLabel}</span>
                  </a>
                </div>
              </div>
            </article>
          ))}

          <div className="sw-ui">
            <p className="sw-count">
              <b>{String(activeSlide + 1).padStart(2, "0")}</b> / 0{slideCount}
            </p>

            <div className="sw-steps" role="tablist" aria-label="Selected work slides">
              {sw.slides.map((slide, idx) => (
                <button
                  key={slide.num}
                  type="button"
                  role="tab"
                  aria-label={`Show ${slide.title}`}
                  aria-selected={activeSlide === idx}
                  onClick={() => scrollToSlide(idx)}
                >
                  <i style={{ ["--p" as string]: getStepFill(idx).toFixed(3) }} />
                </button>
              ))}
            </div>

            <a
              href={sw.allProjectsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="sw-all"
            >
              {sw.allProjectsLabel} ↗
            </a>
          </div>
        </div>
      </div>

      {activeFilmId && (
        <div
          className="film-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Project film"
          onClick={() => setActiveFilmId(null)}
        >
          <button
            type="button"
            className="film-modal-close"
            aria-label="Close project film"
            onClick={() => setActiveFilmId(null)}
          >
            ×
          </button>
          <iframe
            src={`https://www.youtube.com/embed/${activeFilmId}?autoplay=1&playsinline=1&rel=0`}
            title="Selected work film"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
}
