"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ASSETS } from "@/config/assets";
import { CONTENT } from "@/config/content";
import { Glow } from "./Glow";
import { Relief } from "./Relief";
import { SectionMark } from "./SectionMark";

gsap.registerPlugin(ScrollTrigger);

export function OurApproachSection() {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [litWords, setLitWords] = useState(0);


  const approach = CONTENT.ourApproach;
  const words = approach.quote.split(" ");

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setLitWords(words.length); return; }
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 80%",
        end: "bottom 42%",
        scrub: true,
        onUpdate: (self) => {
          setLitWords(Math.round(self.progress * words.length));
        },
      });
    }, el);

    return () => ctx.revert();
  }, [words.length]);

  return (
    <section id="reviews" className="testimonials">
      <div className="testimonials-grid" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <div className="testimonials-title">
        <div className="testimonials-intro">
          <div className="testimonials-label">
            <SectionMark variant="bars" />
            <span className="section-label-text">{approach.label}</span>
          </div>
          <p className="testimonials-summary">{approach.subcopy}</p>
        </div>

        <div className="testimonials-heading-column">
          <Glow className="testimonials-heading">
            {approach.headingStart}
            <span className="accent">{approach.headingAccent}</span>
          </Glow>
        </div>
      </div>

      <div className="testimonials-feature">
        <div ref={cardRef} className="testimonial-card">
          <div className="testimonial-portrait">
            <Relief src={ASSETS.ourApproach.studyImage} alt="3D product study by Smapit" build />
            <span className="testimonial-cut" aria-hidden="true" />
            <span className="testimonial-quote-mark" aria-hidden="true">
              <svg viewBox="0 0 66 53" fill="none">
                <path
                  d="M0 53V29.3C0 12.1 10.6 2.7 26.8 0l2.7 9.8C19.6 12.1 14.9 18.2 14.5 26.5h13.3V53H0Zm37.8 0V29.3C37.8 12.1 48.4 2.7 64.6 0l2.7 9.8c-9.9 2.3-14.6 8.4-15 16.7h13.3V53H37.8Z"
                  fill="currentColor"
                />
              </svg>
            </span>
          </div>

          <div className="testimonial-body">
            <div className="testimonial-services">
              <strong>{approach.methodLeft}</strong>
              <span>{approach.methodRight}</span>
            </div>

            <Glow as="blockquote" className="testimonial-quote">
              {words.map((word, idx) => (
                <span key={idx}>
                  <span className={`approach-word${idx < litWords ? " is-lit" : ""}`}>{word}</span>
                  {idx < words.length - 1 ? " " : ""}
                </span>
              ))}
            </Glow>

            <div className="testimonial-footer">
              <div className="testimonial-author">
                <strong>{approach.author}</strong>
                <p>
                  {approach.authorSubPrefix} {approach.authorSubBy} <b>{approach.authorSubBrand}</b>
                </p>
              </div>
              <span className="testimonial-client-badge">{approach.badgeRight}</span>
            </div>
          </div>
        </div>
      </div>

    </section>
  );
}
