import { Motion } from "@/components/Motion";
import { ClientsSection } from "@/components/ClientsSection";
import { ContactSection } from "@/components/ContactSection";
import { FaqSection } from "@/components/FaqSection";
import { FloatingAssistant } from "@/components/FloatingAssistant";
import { FooterSection } from "@/components/FooterSection";
import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { NewWaySection } from "@/components/NewWaySection";
import { OurApproachSection } from "@/components/OurApproachSection";
import { SelectedWorkSection } from "@/components/SelectedWorkSection";
import { ServicesSection } from "@/components/ServicesSection";
import { WhoWeAreSection } from "@/components/WhoWeAreSection";
import { WhySmapitSection } from "@/components/WhySmapitSection";

export default function HomePage() {
  return (
    <>
      <Motion />
      <Header />
      <main>
        <HeroSection />
        <ClientsSection />
        <WhoWeAreSection />
        <ServicesSection />
        <NewWaySection />
        <SelectedWorkSection />
        <OurApproachSection />
        <WhySmapitSection />
        <FaqSection />
        <ContactSection />
      </main>
      <FooterSection />
      <FloatingAssistant />
    </>
  );
}
