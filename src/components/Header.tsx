"use client";

import { useEffect, useState } from "react";
import { ASSETS } from "@/config/assets";
import { CONTENT } from "@/config/content";
import { LINKS } from "@/config/links";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [activeMega, setActiveMega] = useState<"services" | "industries" | null>(null);
  const [hoveredServiceIdx, setHoveredServiceIdx] = useState(0);
  const [regionOpen, setRegionOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 56);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.documentElement.classList.add("smp-menu-lock");
    } else {
      document.documentElement.classList.remove("smp-menu-lock");
    }
    return () => document.documentElement.classList.remove("smp-menu-lock");
  }, [menuOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveMega(null);
        setRegionOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const servicesMega = CONTENT.header.servicesMega;
  const industriesMega = CONTENT.header.industriesMega;

  return (
    <>
      <header
        className="site-header"
        onMouseLeave={() => setActiveMega(null)}
      >
        <div className="header-left">
          <a href={LINKS.home} className="brand-link" aria-label="Smapit home">
            <img
              src={ASSETS.logos.black}
              alt="Smapit"
              className="brand-logo-img"
              width={110}
              height={22}
            />
          </a>

        </div>

        <nav className="desktop-nav" aria-label="Main navigation">
          {CONTENT.header.nav.map((item) => {
            const hasMega = "mega" in item && item.mega;
            const isOpen = hasMega && activeMega === item.mega;
            return (
              <div
                key={item.label}
                className={`nav-item-wrap${isOpen ? " is-open" : ""}`}
                onMouseEnter={() => {
                  if (hasMega) {
                    setActiveMega(item.mega);
                    setRegionOpen(false);
                  } else {
                    setActiveMega(null);
                  }
                }}
              >
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nav-link"
                  aria-expanded={hasMega ? isOpen : undefined}
                >
                  <span>{item.label}</span>
                  {hasMega && (
                    <svg className="nav-chevron" viewBox="0 0 10 6" fill="none" aria-hidden="true">
                      <path
                        d="M1 1l4 4 4-4"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </a>
              </div>
            );
          })}
        </nav>

        <div className="header-right">
          <div className="region-switch">
            <button
              type="button"
              className="region-toggle"
              aria-label="Region: Global (English). Change region"
              aria-expanded={regionOpen}
              onClick={() => {
                setRegionOpen((prev) => !prev);
                setActiveMega(null);
              }}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.2" />
                <ellipse cx="8" cy="8" rx="3.1" ry="6.5" stroke="currentColor" strokeWidth="1.2" />
                <path d="M1.8 6h12.4M1.8 10h12.4" stroke="currentColor" strokeWidth="1.1" />
              </svg>
              <span className="region-name">{CONTENT.header.regionDesktop}</span>
              <span className="region-code">{CONTENT.header.regionMobile}</span>
            </button>

            {regionOpen && (
              <div className="region-dropdown" role="menu">
                {CONTENT.header.regions.map((reg) => (
                  <a
                    key={reg.label}
                    href={reg.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    role="menuitem"
                    onClick={() => setRegionOpen(false)}
                  >
                    <span>{reg.label}</span>
                    {reg.active && <span className="region-dot" aria-hidden="true" />}
                  </a>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            className="menu-toggle"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => {
              setMenuOpen(true);
              setActiveMega(null);
              setRegionOpen(false);
            }}
          >
            <span />
            <span />
          </button>
        </div>

        {/* Services Mega Dropdown */}
        <div
          id="mega-services"
          className={`mega-panel${activeMega === "services" ? " is-open" : ""}`}
          onMouseEnter={() => setActiveMega("services")}
          onMouseLeave={() => setActiveMega(null)}
        >
          <div className="mega-inner">
            <p className="mega-kicker">
              <span className="mega-kicker-dot" aria-hidden="true" />
              {servicesMega.eyebrow}
              <a href={servicesMega.viewAllHref} target="_blank" rel="noopener noreferrer">
                {servicesMega.viewAllLabel} <i>→</i>
              </a>
            </p>

            <div className="mega-services-grid">
              <ul className="mega-list">
                {servicesMega.items.map((svc, idx) => (
                  <li
                    key={svc.num}
                    data-on={hoveredServiceIdx === idx ? "true" : "false"}
                    onMouseEnter={() => setHoveredServiceIdx(idx)}
                  >
                    <a href={svc.href} target="_blank" rel="noopener noreferrer">
                      <b>{svc.num}</b>
                      <span>
                        <strong>{svc.title}</strong>
                        <small>{svc.desc}</small>
                      </span>
                      <i>↗</i>
                    </a>
                  </li>
                ))}
              </ul>

              <div className="mega-preview">
                {servicesMega.items.map((svc, idx) => (
                  <img
                    key={svc.num}
                    src={svc.preview}
                    alt={svc.title}
                    data-on={hoveredServiceIdx === idx ? "true" : "false"}
                  />
                ))}
                <span className="mega-preview-tag">
                  {servicesMega.items[hoveredServiceIdx]?.num} / 06
                </span>
              </div>
            </div>

            <a
              href={servicesMega.ctaCard.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mega-feature"
            >
              <strong>{servicesMega.ctaCard.title}</strong>
              <span>{servicesMega.ctaCard.body}</span>
              <em>
                {servicesMega.ctaCard.cta} <i>→</i>
              </em>
            </a>
          </div>
        </div>

        {/* Industries Mega Dropdown */}
        <div
          id="mega-industries"
          className={`mega-panel${activeMega === "industries" ? " is-open" : ""}`}
          onMouseEnter={() => setActiveMega("industries")}
          onMouseLeave={() => setActiveMega(null)}
        >
          <div className="mega-inner">
            <p className="mega-kicker">
              <span className="mega-kicker-dot" aria-hidden="true" />
              {industriesMega.eyebrow}
              <a href={industriesMega.viewAllHref} target="_blank" rel="noopener noreferrer">
                {industriesMega.viewAllLabel} <i>→</i>
              </a>
            </p>

            <ul className="mega-tiles">
              {industriesMega.items.map((ind) => (
                <li key={ind.num}>
                  <a href={ind.href} target="_blank" rel="noopener noreferrer">
                    <img src={ind.image} alt={ind.title} />
                    <span className="mega-tile-copy">
                      <b>{ind.num}</b>
                      <span>{ind.title}</span>
                      <i>↗</i>
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            <a
              href={industriesMega.ctaCard.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mega-feature"
            >
              <strong>{industriesMega.ctaCard.title}</strong>
              <span>{industriesMega.ctaCard.body}</span>
              <em>
                {industriesMega.ctaCard.cta} <i>→</i>
              </em>
            </a>
          </div>
        </div>
      </header>

      {activeMega && (
        <div
          className="mega-backdrop"
          aria-hidden="true"
          onClick={() => setActiveMega(null)}
        />
      )}

      {/* Floating square menu toggle visible after scroll */}
      <button
        type="button"
        className={`floating-menu-toggle${scrolled && !menuOpen ? " is-visible" : ""}`}
        aria-label="Open menu"
        onClick={() => setMenuOpen(true)}
      >
        <span />
        <span />
      </button>

      {/* Slide-out Menu Drawer */}
      {menuOpen && (
        <div className="menu-overlay" role="dialog" aria-modal="true" aria-label="Studio navigation">
          <div className="menu-shade" onClick={() => setMenuOpen(false)} />
          <div id="studio-menu" className="studio-menu">
            <div className="smenu-head">
              <span className="smenu-head-label">MENU</span>
              <button
                type="button"
                className="smenu-close"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
              >
                <span />
                <span />
              </button>
            </div>

            <div className="smenu-body">
              <ul className="smenu-mobile-links">
                {CONTENT.header.drawer.mobileMain.map((item) => (
                  <li key={item.label}>
                    <a href={item.href} target="_blank" rel="noopener noreferrer">
                      <span>{item.label}</span>
                      <span>→</span>
                    </a>
                  </li>
                ))}
              </ul>

              <div className="smenu-groups">
                <div className="smenu-group">
                  <p className="smenu-caption">COMPANY</p>
                  <ul>
                    {CONTENT.header.drawer.company.map((item) => {
                      const isAnchor = item.href.startsWith("#");
                      return (
                        <li key={item.label}>
                          <a
                            href={item.href}
                            target={isAnchor ? undefined : "_blank"}
                            rel={isAnchor ? undefined : "noopener noreferrer"}
                            onClick={() => setMenuOpen(false)}
                          >
                            {item.label}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="smenu-group">
                  <p className="smenu-caption">EXPLORE</p>
                  <ul>
                    {CONTENT.header.drawer.explore.map((item) => (
                      <li key={item.label}>
                        <a href={item.href} target="_blank" rel="noopener noreferrer">
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="smenu-contact">
                <p className="smenu-caption">CONTACT</p>
                <a href={LINKS.phone} className="smenu-phone">
                  {CONTENT.contact.phone}
                </a>
                <a href={LINKS.email} className="smenu-email">
                  {CONTENT.contact.email} ↗
                </a>
                <p className="smenu-address">{CONTENT.contact.address}.</p>
              </div>

              <div className="smenu-region">
                <p className="smenu-caption">REGION</p>
                <div className="smenu-region-list">
                  {CONTENT.header.regions.map((reg) => (
                    <a
                      key={reg.label}
                      href={reg.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-current={reg.active ? "true" : undefined}
                    >
                      {reg.label}
                    </a>
                  ))}
                </div>
              </div>

              <div className="smenu-foot">
                <div className="smenu-legal">
                  {CONTENT.footer.legal.map((item) => (
                    <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer">
                      {item.label}
                    </a>
                  ))}
                </div>

                <div className="smenu-social">
                  <a
                    href={LINKS.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Smapit Instagram"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                    </svg>
                  </a>
                  <a
                    href={LINKS.social.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Smapit YouTube"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
                      <polygon points="10,9.5 15.5,12 10,14.5" fill="currentColor" stroke="none" />
                    </svg>
                  </a>
                </div>

                <p className="smenu-credit">© 2026 Smapit Media. All rights reserved.</p>
              </div>
            </div>

            <div className="smenu-actions">
              <a
                href={LINKS.bookCall}
                target="_blank"
                rel="noopener noreferrer"
                className="smenu-btn-book"
              >
                {CONTENT.header.bookCallLabel}
              </a>
              <a
                href={LINKS.anchors.contact}
                className="smenu-btn-start"
                onClick={() => setMenuOpen(false)}
              >
                {CONTENT.hero.ctaLabel} +
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
