import { Preloader } from "@/components/Preloader";
import { Navbar } from "@/components/Navbar";
import { PromoBannerStrip } from "@/components/PromoBannerStrip";
import { HeroSection } from "@/components/HeroSection";
import { Coffee3DSection } from "@/components/Coffee3DSection";
import { HomeCuratedChapters } from "@/components/HomeCuratedChapters";
import { HomeReviewsSection } from "@/components/HomeReviewsSection";
import { WhatsAppWidget } from "@/components/WhatsAppWidget";
import { Footer } from "@/components/Footer";

export default function HomePage() {
  return (
    <>
      <Preloader />
      <Navbar />
      <main id="main-content" className="paper-grain">
        <HeroSection />
        <PromoBannerStrip />
        <Coffee3DSection />
        <HomeCuratedChapters />
        <HomeReviewsSection />
      </main>
      <Footer />
      <WhatsAppWidget />
    </>
  );
}
