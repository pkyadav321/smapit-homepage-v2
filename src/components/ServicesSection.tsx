"use client";

import { useEffect, useRef } from "react";
import { CONTENT } from "@/config/content";
import { Glow } from "./Glow";
import { Relief } from "./Relief";
import { SectionMark } from "./SectionMark";

export function ServicesSection() {
  const svc = CONTENT.services;
  const cards = useRef<HTMLDivElement>(null);

  // Service films play only while on screen, and never with reduced motion.
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const io = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        const film = target as HTMLVideoElement;
        if (isIntersecting && !reduced.matches) film.play().catch(() => { /* The poster stays. */ });
        else film.pause();
      }
    });
    cards.current?.querySelectorAll("video").forEach((film) => io.observe(film));
    return () => io.disconnect();
  }, []);

  return (
    <section id="services" className="service-section">
      <div className="services-grid" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <div className="services-inner">
        <div className="services-heading-column">
          <div className="services-sticky">
            <div className="services-intro">
              <div className="services-label">
                <SectionMark variant="bars" />
                <span className="section-label-text">{svc.label}</span>
              </div>

              <Glow>
                <span>{svc.titleLine1}</span>
                <span>{svc.titleLine2}</span>
              </Glow>

              <p className="services-summary">{svc.subtitle}</p>
            </div>

            <div className="services-beyond">
              <div>
                <p className="services-eyebrow">{svc.promptEyebrow}</p>
                <p className="services-copy">{svc.promptSub}</p>
              </div>
              <a href={svc.ctaHref} className="project-button services-cta">
                <span>{svc.ctaLabel}</span>
                <span className="plus" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="service-cards" ref={cards}>
          {svc.items.map((item) => (
            <article key={item.num} className="service-card" data-link="true">
              <div className="service-card-heading">
                <span className="service-counter">{item.num}</span>
                <Glow as="h3" className="service-title" text={item.title}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="service-detail-link"
                  >
                    {item.title}
                  </a>
                </Glow>
              </div>

              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="service-go"
                aria-label={`Explore ${item.title}`}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M4 12L12 4M12 4H5.5M12 4V10.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>

              <div className="service-images">
                {item.media.map((tile, idx) => (
                  <div key={`${item.num}-${idx}`} className="service-image"
                    onPointerMove={event => {
                      if (event.pointerType !== "mouse") return;
                      const el = event.currentTarget;
                      const rect = el.getBoundingClientRect();
                      const x = (event.clientX - rect.left) / rect.width;
                      const y = (event.clientY - rect.top) / rect.height;
                      el.style.setProperty("--pitch", (0.5 - y) * 7 + "deg");
                      el.style.setProperty("--yaw", (x - 0.5) * 9 + "deg");
                      el.style.setProperty("--glint", x * 100 + "%");
                    }}
                    onPointerLeave={({currentTarget}) => {
                      for (const key of ["--pitch", "--yaw", "--glint"]) currentTarget.style.removeProperty(key);
                    }}>
                    {tile.type === "video" ? (
                      <video
                        src={tile.src}
                        poster={tile.poster}
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        aria-label={tile.alt}
                      />
                    ) : (
                      <Relief src={tile.src} alt={tile.alt} build order={idx} />
                    )}
                  </div>
                ))}
              </div>

              <div className="service-details">
                <div className="service-description">
                  <p>{item.description}</p>
                </div>
                <div className="service-tags">
                  {item.tags.map((tag) => (
                    <span key={tag} className="service-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="services-mobile-footer">
          <div>
            <p className="services-eyebrow">{svc.promptEyebrow}</p>
            <p className="services-copy">{svc.promptSub}</p>
          </div>
          <a href={svc.ctaHref} className="project-button services-cta">
            <span>{svc.ctaLabel}</span>
            <span className="plus" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

