export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function withBasePath(path: string): string {
  return `${BASE_PATH}${path}`;
}

const p = withBasePath;

export const ASSETS = {
  intro: {
    video: p("/assets/smapit-intro-1080.ae022656cdf7.mp4"),
  },
  logos: {
    black: p("/assets/smapit-logo-dark.svg"),
    white: p("/assets/smapit-logo-hero.svg"),
    heroSvg: p("/assets/smapit-logo-hero.svg"),
    heroPng: p("/assets/smapit-logo-white-official.png"),
    officialRawSvg: p("/assets/smapit-logo-layer1.svg"),
  },
  marks: {
    sectionMarkSvgs: [
      { src: p("/assets/svg-1624066_478.svg"), width: 12 },
      { src: p("/assets/svg1466482564_472.svg"), width: 10 },
      { src: p("/assets/svg1831136580_487.svg"), width: 8 },
      { src: p("/assets/svg-149412160_483.svg"), width: 6 },
      { src: p("/assets/svg1352727656_483.svg"), width: 4 },
    ],
    cornerNotchSvg: p("/assets/svg1006181588_292.svg"),
    grain: p("/assets/grain.jpg"),
  },
  hero: {
    chromeStar: p("/assets/hero-chrome-star.png"),
  },
  clients: [
    { name: "Lifelong", src: p("/assets/client-logo-lifelong.png"), tone: "default" as const },
    { name: "Luminous", src: p("/assets/client-logo-luminous.png"), tone: "default" as const },
    { name: "Philips", src: p("/assets/client-logo-philips.png"), tone: "default" as const },
    { name: "Amazon", src: p("/assets/client-logo-amazon.png"), tone: "default" as const },
    { name: "Intel", src: p("/assets/client-logo-intel.png"), tone: "default" as const },
    { name: "IKEA", src: p("/assets/client-logo-ikea.png"), tone: "keep" as const },
    { name: "Amaze", src: p("/assets/client-logo-amaze.png"), tone: "default" as const },
    { name: "Times Black", src: p("/assets/client-logo-times-black.png"), tone: "default" as const },
    { name: "noon", src: p("/assets/client-logo-noon.png"), tone: "default" as const },
    { name: "GoMechanic", src: p("/assets/client-logo-gomechanic.png"), tone: "default" as const },
    { name: "Pentonic", src: p("/assets/client-logo-pentonic.png"), tone: "default" as const },
    { name: "Cookist", src: p("/assets/client-logo-cookist.png"), tone: "default" as const },
    { name: "Kidsomate", src: p("/assets/client-logo-kidsomate.png"), tone: "default" as const },
    { name: "Artikel", src: p("/assets/client-logo-artikel.png"), tone: "default" as const },
    { name: "evereve", src: p("/assets/client-logo-evereve.png"), tone: "keep" as const },
    { name: "KareIn", src: p("/assets/client-logo-karein.png"), tone: "invert" as const },
  ],
  whoWeAre: {
    leftImage: p("/assets/work-mivi-960.ae2ae4a5c236.webp"),
    rightImage: p("/assets/work-gaming-mouse-960.6d8b36945a38.webp"),
  },
  showreel: {
    // 3x3 row order (index 4 = center tile)
    tiles: [
      {
        wide: p("/assets/showreel-wide-1.mp4"),
        widePoster: p("/assets/showreel-wide-1-960.30e79252cabf.webp"),
        tall: p("/assets/showreel-preview-1.mp4"),
        tallPoster: p("/assets/showreel-preview-1.jpg"),
      },
      {
        wide: p("/assets/showreel-wide-2.mp4"),
        widePoster: p("/assets/showreel-wide-2.jpg"),
        tall: p("/assets/showreel-preview-2.mp4"),
        tallPoster: p("/assets/showreel-preview-2.jpg"),
      },
      {
        wide: p("/assets/showreel-wide-3.mp4"),
        widePoster: p("/assets/showreel-wide-3-960.81b695aa7c1b.webp"),
        tall: p("/assets/showreel-preview-3.mp4"),
        tallPoster: p("/assets/showreel-preview-3.jpg"),
      },
      {
        wide: p("/assets/showreel-wide-4.mp4"),
        widePoster: p("/assets/showreel-wide-4-960.82da3e7e5003.webp"),
        tall: p("/assets/showreel-preview-4.mp4"),
        tallPoster: p("/assets/showreel-preview-4.jpg"),
      },
      {
        wide: p("/assets/showreel-wide-5.mp4"),
        widePoster: p("/assets/showreel-wide-5-960.2b7b336d018c.webp"),
        tall: p("/assets/showreel-preview-5.mp4"),
        tallPoster: p("/assets/showreel-preview-5.jpg"),
        isCenter: true,
      },
      {
        wide: p("/assets/showreel-wide-6.mp4"),
        widePoster: p("/assets/showreel-wide-6-960.0e85b3a4d806.webp"),
        tall: p("/assets/showreel-preview-6.mp4"),
        tallPoster: p("/assets/showreel-preview-6.jpg"),
      },
      {
        wide: p("/assets/showreel-wide-7.mp4"),
        widePoster: p("/assets/showreel-wide-7-960.646036dc150e.webp"),
        tall: p("/assets/showreel-preview-7.mp4"),
        tallPoster: p("/assets/showreel-preview-7-406.ed80b7f1305e.webp"),
      },
      {
        wide: p("/assets/showreel-wide-8.mp4"),
        widePoster: p("/assets/showreel-wide-8-960.7df357a56e33.webp"),
        tall: p("/assets/showreel-tall-8.mp4"),
        tallPoster: p("/assets/showreel-tall-8-540.85e0d32816f6.webp"),
      },
      {
        wide: p("/assets/showreel-wide-9.mp4"),
        widePoster: p("/assets/showreel-wide-9-960.f2c4c244b879.webp"),
        tall: p("/assets/showreel-tall-9.mp4"),
        tallPoster: p("/assets/showreel-tall-9.jpg"),
      },
    ],
  },
  services: {
    s1: [
      { type: "image" as const, src: p("/assets/portfolio-render-44-1920.c79643eeeda0.webp"), alt: "3D product visualization render" },
      { type: "image" as const, src: p("/assets/electronics-gold-earbuds-1920.234a8c4ea6a7.webp"), alt: "Gold earbuds 3D product render" },
    ],
    s2: [
      {
        type: "video" as const,
        src: p("/assets/portfolio-loop-oven-reveal.mp4"),
        poster: p("/assets/portfolio-loop-oven-reveal-poster-1600.564f467a675f.webp"),
        alt: "Oven reveal 3D animation",
      },
      {
        type: "video" as const,
        src: p("/assets/portfolio-loop-projector-desk.mp4"),
        poster: p("/assets/portfolio-loop-projector-desk-poster-1600.6ad486b9a0ea.webp"),
        alt: "Projector desk CGI animation",
      },
    ],
    s3: [
      { type: "image" as const, src: p("/assets/ai-portfolio-hybrid-03-1920.55c483c3195f.webp"), alt: "AI outdoor bicycle campaign frame" },
      { type: "image" as const, src: p("/assets/ai-closing-treadmill-fire-1920.7c4eb6e51a2a.webp"), alt: "AI treadmill concept campaign" },
    ],
    s4: [
      { type: "image" as const, src: p("/assets/micro-drama-beat-01-setup-960.4f0ce16f6250.webp"), alt: "AI micro drama beat 1 setup" },
      { type: "image" as const, src: p("/assets/micro-drama-beat-04-answer-960.c8e710df83a5.webp"), alt: "AI micro drama beat 4 answer" },
    ],
    s5: [
      { type: "image" as const, src: p("/assets/service-5-1-1280.31f52b92a742.webp"), alt: "Ecommerce listing creative 1" },
      { type: "image" as const, src: p("/assets/service-5-2-1280.f8af6a4cfaac.webp"), alt: "Ecommerce listing creative 2" },
    ],
    s6: [
      { type: "image" as const, src: p("/assets/space-kitchen-interior-1920.af1aeaa898e9.webp"), alt: "3D kitchen interior visualization" },
      { type: "image" as const, src: p("/assets/interior-living-room-leather-sofa-1920.c5e5c252e96b.webp"), alt: "3D living room interior visualization" },
    ],
  },
  industriesDropdown: {
    consumerElectronics: p("/assets/portfolio-render-27-1600.7c1dde4724ed.webp"),
    fmcgD2c: p("/assets/portfolio-render-15-1920.5b5b153772dc.webp"),
    personalCare: p("/assets/portfolio-render-30-1600.4a9622139a78.webp"),
    furnitureHomeGoods: p("/assets/portfolio-render-31-1920.7310f0b3481d.webp"),
    industrialProducts: p("/assets/portfolio-render-37-1920.5f51e52ce0bb.webp"),
    realEstate: p("/assets/interior-living-room-leather-sofa-1920.c5e5c252e96b.webp"),
  },
  newWay: {
    step1Product: p("/assets/service-1-1-1200.979ab2e2cbb2.webp"),
    step3Cards: [
      {
        num: "01",
        label: "3D MODEL",
        src: p("/assets/ai-portfolio-hybrid-05-1920.869ce7794d5c.webp"),
        alt: "3D model wireframe bicycle",
      },
      {
        num: "02",
        label: "AI SCENE",
        src: p("/assets/ai-portfolio-hybrid-03-1920.55c483c3195f.webp"),
        alt: "AI generated mountain scene with locked bicycle",
      },
      {
        num: "03",
        label: "FINAL OUTPUT",
        src: p("/assets/ai-portfolio-hybrid-02-1920.2aa0451c2b06.webp"),
        alt: "Final studio campaign output",
        badges: ["FILM", "STILL", "SOCIAL"],
      },
    ],
  },
  selectedWork: {
    miviPoster: p("/assets/portfolio-loop-earbuds-case-poster-1600.79710797871c.webp"),
    lifelongVideo: p("/assets/lifelong-film-hero.mp4"),
    lifelongPoster: p("/assets/lifelong-film-hero-poster-1920.1748097edeb0.webp"),
    lifelongLogo: p("/assets/client-logo-lifelong.png"),
    airFryerImage: p("/assets/work-air-fryer-1280.2d8be0006f3e.webp"),
  },
  ourApproach: {
    studyImage: p("/assets/service-1-1-1200.979ab2e2cbb2.webp"),
  },
  faq: {
    q1: [
      p("/assets/faq-Uxvv7FDO9rX0PiYWTwBYfQ9IfVU-960.8eaf8b9c631e.webp"),
      p("/assets/faq-o11Y43pucQaabqElOz7c1klds-960.65497dd1102e.webp"),
    ],
    q2: [
      p("/assets/faq-X2m0LlavQ5hVmwC8MRRbV0Fxoco-1200.0dded6c0ff40.webp"),
      p("/assets/faq-fAJuLGykzvkQJSsjjB5tYFuDy38-960.84207d14f76f.webp"),
    ],
    q3: [p("/assets/faq-SFtrpgoY0jrw6ld77yTQ7zXOd4-1200.979ab2e2cbb2.webp")],
  },
  contact: {
    waveShader: p("/assets/features-wave.frag"),
  },
} as const;
