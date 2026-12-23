"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SpeakerStudy } from "./SpeakerStudy";
import { CONTENT } from "@/config/content";
import { glideTo } from "@/lib/loop";
import { Glow } from "./Glow";
import { SectionMark } from "./SectionMark";

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function NewWaySection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const updateVars = (p: number) => {
      setProgress(p);
      setActiveStep(p < 0.34 ? 0 : p < 0.67 ? 1 : 2);
    };

    updateVars(0);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: track,
        start: "top 60px",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => updateVars(self.progress),
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const jumpToStep = (idx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top - 60;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight + 60);
    const targets = [0.05, 0.52, 0.96];
    glideTo(trackTop + scrollable * targets[idx]);
  };

  const nw = CONTENT.newWay;


  const getTabProgress = (idx: number) => {
    const segStart = idx / 3;
    const segEnd = (idx + 1) / 3;
    return clamp01((progress - segStart) / (segEnd - segStart));
  };

  return (
    <section id="new-way" ref={sectionRef} className="creative-story">
      <div className="creative-guides" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <div className="creative-intro">
        <div className="creative-label">
          <SectionMark variant="bars" />
          <span className="section-label-text">{nw.label}</span>
        </div>

        <Glow>
          <span>{nw.headingBright}</span>
          <span className="muted-line">{nw.headingMuted}</span>
        </Glow>
      </div>

      <div ref={trackRef} className="creative-track">
        <div className="creative-scene">
          <div className="creative-scene-inner">
            <div className="creative-copy-column">
              <div className="creative-chapters">
                {nw.steps.map((step, idx) => (
                  <div
                    key={step.num}
                    className="creative-chapter"
                    data-active={activeStep === idx ? "true" : "false"}
                  >
                    <p className="creative-chapter-label">
                      <span>{step.num}</span>
                      {step.eyebrow}
                    </p>
                    <Glow as="h3">{step.title}</Glow>
                    <p className="creative-body">{step.body}</p>
                    <p className="creative-note">{step.kicker}</p>
                  </div>
                ))}
              </div>

              <p className="creative-scroll-cue" aria-hidden="true">
                <span>↓</span> {nw.followHint}
              </p>
            </div>

            <div className="creative-visual-column">
              <div className="creative-canvas">
                <SpeakerStudy progress={progress} />
              </div>
            </div>

            <div className="creative-story-nav" role="tablist" aria-label="Creation phases">
              {nw.steps.map((step, idx) => (
                <button
                  key={step.num}
                  type="button"
                  role="tab"
                  aria-current={activeStep === idx ? "step" : undefined}
                  aria-selected={activeStep === idx}
                  style={{ ["--chapter-progress" as string]: getTabProgress(idx).toFixed(3) }}
                  onClick={() => jumpToStep(idx)}
                >
                  <span>{step.num}</span>
                  <strong>{step.tabCode}</strong>
                  <span className="creative-nav-description">{step.tabLabel}</span>
                  <i aria-hidden="true" />
                </button>
              ))}
            </div>

            <div className="creative-end-line">
              <p>{nw.footerLeft}</p>
              <a href={nw.footerLinkHref}>
                {nw.footerLinkLabel} <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
