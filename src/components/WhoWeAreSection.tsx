"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ASSETS } from "@/config/assets";
import { CONTENT } from "@/config/content";
import { Glow } from "./Glow";
import { Relief } from "./Relief";
import { SectionMark } from "./SectionMark";

gsap.registerPlugin(ScrollTrigger);

export function WhoWeAreSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const leftImgRef = useRef<HTMLDivElement | null>(null);
  const rightImgRef = useRef<HTMLDivElement | null>(null);

  const line1 = CONTENT.whoWeAre.line1;
  const line2 = CONTENT.whoWeAre.line2;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      if (leftImgRef.current) {
        gsap.fromTo(
          leftImgRef.current,
          { y: 75, rotationY: 24, rotationZ: -5, transformPerspective:900 },
          {
            y: -56, rotationY:-12, rotationZ:3,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }

      if (rightImgRef.current) {
        gsap.fromTo(
          rightImgRef.current,
          { y: 115, rotationY:-26, rotationZ:5, transformPerspective:900 },
          {
            y: -80, rotationY:14, rotationZ:-4,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }
    }, el);

    return () => ctx.revert();
  }, []);



  return (
    <section id="who-we-are" ref={sectionRef} className="about">
      <div className="about-grid" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <div className="about-inner">
        <div className="about-images" aria-hidden="true">
          <div ref={leftImgRef} className="about-photo-left">
            <img
              src={ASSETS.whoWeAre.leftImage}
              alt="Mivi earbuds 3D render by Smapit"
              width={280}
              height={315}
            />
          </div>
          <div ref={rightImgRef} className="about-photo-right">
            <Relief
              src={ASSETS.whoWeAre.rightImage}
              alt="Gaming mouse 3D render by Smapit"
            />
          </div>
        </div>

        <div className="about-composition">
          <div className="about-label-row">
            <div className="about-label">
              <SectionMark variant="bars" />
              <span className="section-label-text">{CONTENT.whoWeAre.label}</span>
            </div>
          </div>

          <div className="about-stage-slot" aria-hidden="true" />

          <div className="about-heading-layer">
            <Glow className="about-heading">
              <span className="about-heading-line">{line1}</span>
              <span className="about-heading-line">{line2}</span>
            </Glow>
          </div>

          <div className="about-author-row">
            <p className="about-quote">{CONTENT.whoWeAre.body}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
