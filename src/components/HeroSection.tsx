import { ReelStage } from "./ReelStage";
import { CONTENT } from "@/config/content";
import { LINKS } from "@/config/links";

/** Full-width film with the headline, one rule and two actions along its foot. */
export function HeroSection() {
  const { line1, line2, subtitle, ctaLabel, ctaHref } = CONTENT.hero;
  return (
    <section id="top" className="hero">
      <ReelStage>
        <div className="hero-foot">
          <div className="hero-copy">
            <h1>
              <span>{line1}</span> <span>{line2}</span>
            </h1>
            <p>{subtitle}</p>
          </div>
          <div className="hero-buttons">
            <a href={ctaHref} className="hero-pill is-solid">
              {ctaLabel}
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 18 18 6M8 6h10v10" stroke="currentColor" strokeWidth="2" />
              </svg>
            </a>
            <a href={LINKS.bookCall} target="_blank" rel="noopener noreferrer" className="hero-pill is-glass">
              <i aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z"
                    fill="currentColor"
                  />
                </svg>
              </i>
              {CONTENT.header.bookCallLabel}
            </a>
          </div>
        </div>
      </ReelStage>
    </section>
  );
}
