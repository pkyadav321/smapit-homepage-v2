import { ASSETS } from "@/config/assets";
import { CONTENT } from "@/config/content";
import { LINKS } from "@/config/links";

export function FooterSection() {
  const f=CONTENT.footer;
  const secondary=f.navLinks.filter(item=>!["ABOUT US","SERVICES","CONTACT"].includes(item.label));
  return (
    <footer id="footer" className="studio-end">
      <div className="end-primary">
        <a href="#top"><img src={ASSETS.logos.black} width="106" height="24" alt="Smapit"/></a>
        <nav aria-label="Footer navigation">
          <a href="#portfolio">Work</a><a href="#services">Services</a>
          <a href="#who-we-are">About</a><a href="#contact">Contact</a>
          <details name="footer-options">
            <summary>More</summary>
            <div className="end-menu">
              {secondary.map(item=><a key={item.label} href={item.href}>{["AI","FAQ"].includes(item.label) ? item.label : item.label.toLowerCase()}</a>)}
              <a href={LINKS.main.aboutUs}>About us</a>
              <a href={LINKS.main.services}>All services</a>
              <a href={LINKS.main.contacts}>Contact details</a>
            </div>
          </details>
        </nav>
        <div><a href={LINKS.social.instagram}>Instagram ↗</a><a href={LINKS.social.youtube}>YouTube ↗</a></div>
      </div>
      <div className="end-secondary">
        <span>{f.copyrightPrefix}{f.copyrightBrand}</span>
        <div>
          <details name="footer-options"><summary>Company details</summary><div className="end-menu">{f.cinLine}. {f.copyrightSuffix}</div></details>
          {f.legal.map(item=><a key={item.label} href={item.href}>{item.label.toLowerCase()}</a>)}
          <details name="footer-options"><summary>Global</summary><div className="end-menu">
            {CONTENT.header.regions.map(region=><a href={region.href} key={region.href}>{region.label}</a>)}
          </div></details>
        </div>
      </div>
    </footer>
  );
}
