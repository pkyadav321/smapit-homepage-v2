import { ReelStage } from "./ReelStage";
import { CONTENT } from "@/config/content";

export function HeroSection() {
  const { markets, ctaLabel, ctaHref, badges } = CONTENT.hero;
  return (
    <section id="top" className="hero">
      <ReelStage />
      <div className="hero-actions">
        <div className="hero-markets">
          <div>
            <div className="market-names">{markets.map(country => <span key={country}>{country}</span>)}</div>
          </div>
        </div>
        <div className="hero-cta-wrap">
          <a href={ctaHref} className="studio-cta">
            {ctaLabel}
            <span aria-hidden="true"><svg width="21" height="21" viewBox="0 0 24 24" fill="none"><path d="M5 19 19 5M6 5h13v13" stroke="currentColor" strokeWidth="1.7" /></svg></span>
          </a>
        </div>
        <div className="hero-proof">
          <div>
            <div className="market-names">{badges.map(name => <span key={name}>{name}</span>)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
