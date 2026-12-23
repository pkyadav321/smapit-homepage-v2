"use client";

import { useState } from "react";
import { CONTENT } from "@/config/content";
import { Glow } from "./Glow";
import { Relief } from "./Relief";
import { SectionMark } from "./SectionMark";

export function FaqSection() {
  const [openIndices, setOpenIndices] = useState<number[]>([0]);
  const faq = CONTENT.faq;

  const toggleItem = (idx: number) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  return (
    <section id="faq" className="faq-shell">
      <div className="faq-guides" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <div className="faq-section">
        <div className="faq-inner">
          <aside className="faq-aside">
            <div className="faq-intro">
              <div className="faq-label">
                <SectionMark variant="bars" />
                <span className="section-label-text">{faq.label}</span>
              </div>

              <Glow className="faq-heading">
                <span>{faq.titleLine1}</span>
                <span>{faq.titleLine2}</span>
              </Glow>

              <p className="faq-summary">{faq.subtitle}</p>
            </div>

            <div className="faq-contact">
              <div>
                <p className="faq-eyebrow">{faq.promptEyebrow}</p>
                <p className="faq-copy">{faq.promptSub}</p>
              </div>

              <div className="faq-cta">
                <a href={faq.ctaHref} className="project-button">
                  <span>{faq.ctaLabel}</span>
                  <span className="plus" aria-hidden="true" />
                </a>
              </div>
            </div>
          </aside>

          <div className="faq-accordion">
            {faq.items.map((item, idx) => {
              const isOpen = openIndices.includes(idx);
              return (
                <div
                  key={item.num}
                  className="faq-item"
                  data-open={isOpen ? "true" : "false"}
                >
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => toggleItem(idx)}
                  >
                    <span className="faq-question-line">
                      <span className="faq-number-box">{item.num}</span>
                      <span className="faq-question-text">{item.question}</span>
                    </span>
                    <span className="faq-plus" aria-hidden="true" />
                  </button>

                  {isOpen && (
                    <div className="faq-answer-panel">
                      <p className="faq-answer">{item.answer}</p>
                      {item.images.length > 0 && (
                        <div className="faq-pictures">
                          {item.images.map((src, imgIdx) => (
                            <div key={src} className="faq-image">
                              <Relief
                                src={src}
                                alt={`${item.question} example ${imgIdx + 1}`}
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
