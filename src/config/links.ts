export const SITE_BASE = "https://smapitmedia.com";

export const liveUrl = (path: string) =>
  path.startsWith("http") || path.startsWith("#") || path.startsWith("mailto:") || path.startsWith("tel:")
    ? path
    : `${SITE_BASE}${path.startsWith("/") ? path : `/${path}`}`;

export const LINKS = {
  home: "#top",
  bookCall: "https://cal.com/smapit-team/get-started-with-smapit-india",
  email: "mailto:info@smapit.in",
  phone: "tel:+917042396923",
  anchors: {
    top: "#top",
    clients: "#clients",
    whoWeAre: "#who-we-are",
    showreel: "#showreel",
    services: "#services",
    newWay: "#new-way",
    selectedWork: "#portfolio",
    ourApproach: "#reviews",
    whySmapit: "#why-smapit",
    faq: "#faq",
    contact: "#contact",
  },
  main: {
    aboutUs: liveUrl("/about-us/"),
    services: liveUrl("/services/"),
    industries: liveUrl("/industries/"),
    projects: liveUrl("/projects/"),
    guides: liveUrl("/guides/"),
    blog: liveUrl("/blog/"),
    contacts: liveUrl("/contacts/"),
    ai: liveUrl("/ai/"),
    smapitEngine: liveUrl("/smapit-engine/"),
    partners: liveUrl("/partners/"),
    careers: liveUrl("/career/"),
    privacyPolicy: liveUrl("/privacy-policy/"),
    terms: liveUrl("/terms/"),
  },
  regions: {
    global: liveUrl("/"),
    us: liveUrl("/us/"),
    ae: liveUrl("/ae/"),
  },
  services: {
    productViz: liveUrl("/services/3d-product-visualization/"),
    animationCgi: liveUrl("/services/3d-animation-cgi-films/"),
    aiAds: liveUrl("/services/ai-ads-films/"),
    aiMicroDramas: liveUrl("/services/ai-micro-dramas-concept-ads/"),
    ecommerce: liveUrl("/services/ecommerce-listing-creatives/"),
    spacesRealEstate: liveUrl("/services/spaces-real-estate/"),
  },
  industries: {
    consumerElectronics: liveUrl("/industries/consumer-electronics/"),
    fmcgD2c: liveUrl("/industries/fmcg-d2c/"),
    personalCare: liveUrl("/industries/personal-care/"),
    furnitureHomeGoods: liveUrl("/industries/furniture-home-goods/"),
    industrialProducts: liveUrl("/industries/industrial-products/"),
    realEstate: liveUrl("/industries/real-estate/"),
  },
  caseStudies: {
    miviSuperPods: liveUrl("/projects/mivi-superpods/"),
    lifelongScooter: liveUrl("/projects/lifelong-kids-scooter/"),
    allProjects: liveUrl("/projects/"),
  },
  films: {
    showreelYoutubeId: "FL1CVsZrEBM",
    showreelWatchUrl: "https://www.youtube.com/watch?v=FL1CVsZrEBM",
    miviYoutubeId: "DD0rr3-WzgY",
    miviWatchUrl: "https://www.youtube.com/watch?v=DD0rr3-WzgY",
    lifelongYoutubeId: "VQgWVVxNcAw",
    lifelongWatchUrl: "https://www.youtube.com/watch?v=VQgWVVxNcAw",
    airFryerYoutubeId: "OP5gkxmM734",
    airFryerWatchUrl: "https://www.youtube.com/watch?v=OP5gkxmM734",
  },
  social: {
    instagram: "https://www.instagram.com/smapit_official/",
    youtube: "https://www.youtube.com/@smapit_media",
  },
} as const;
