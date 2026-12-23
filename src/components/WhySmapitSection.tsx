"use client";

import { useState } from "react";
import { CONTENT } from "@/config/content";
import { Glow } from "./Glow";
import { SectionMark } from "./SectionMark";

export function WhySmapitSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const why = CONTENT.whySmapit;

  return (
    <section id="why-smapit" className="why-section">
      <div className="why-guides" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <div className="why-inner">
        <div className="why-label">
          <SectionMark variant="chevrons" />
          <span className="section-label-text">{why.label}</span>
        </div>

        <div className="why-heading">
          <Glow>
            {why.headingStart}
            <span>{why.headingAccent}</span>
          </Glow>
          <p>{why.sideText}</p>
        </div>

        <div className="why-table-head" aria-hidden="true">
          <div>{why.col1Head}</div>
          <div className="why-head-smapit">
            <div className="why-head-title">
              {why.col2Head}
              <i />
            </div>
            <div className="why-head-sub">{why.col2Sub}</div>
          </div>
          <div className="why-head-others">
            <div className="why-head-title">{why.col3Head}</div>
            <div className="why-head-sub">{why.col3Sub}</div>
          </div>
        </div>

        <div className="why-rows">
          {why.rows.map((row, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={row.num} className={`why-row${isOpen ? " is-open" : ""}`}>
                <button
                  type="button"
                  className="why-row-toggle"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                >
                  <span className="why-number">{row.num}</span>
                  <span>{row.metric}</span>
                  <span className="why-plus" aria-hidden="true" />
                </button>

                <div className="why-panel-inner">
                  <div className="why-smapit-cell">
                    <span className="why-mobile-brand">
                      {why.col2Head}
                      <i aria-hidden="true" />
                    </span>
                    <div>
                      <p className="why-result">{row.smapit}</p>
                      {isOpen && <p className="why-detail">{row.smapitDetail}</p>}
                    </div>
                  </div>

                  <div className="why-other-cell">
                    <span className="why-mobile-brand">{why.col3Head}</span>
                    <p>{row.others}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="why-bottom">
          <p>{why.footnote}</p>
          <a href={why.ctaHref} className="why-cta">
            <span>{why.ctaLabel}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
