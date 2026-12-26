import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { VisitCanopyHero } from "@/components/VisitCanopyHero";
import { ReservationSection } from "@/components/ReservationSection";
import { VisitSection } from "@/components/VisitSection";
import { Footer } from "@/components/Footer";
import { WhatsAppWidget } from "@/components/WhatsAppWidget";

export const metadata: Metadata = {
  title: "Reserve & Visit",
  description:
    "Request a table reservation, check opening hours, or get directions to Bella Cafe at 3/43 Vikas Khand, Gomti Nagar, Lucknow.",
};

export default function VisitPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="paper-grain pt-16">
        <VisitCanopyHero />
        <ReservationSection />
        <VisitSection />
      </main>
      <Footer />
      <WhatsAppWidget />
    </>
  );
}
