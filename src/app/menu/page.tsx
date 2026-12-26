import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { MenuSection } from "@/components/MenuSection";
import { Footer } from "@/components/Footer";
import { WhatsAppWidget } from "@/components/WhatsAppWidget";

export const metadata: Metadata = {
  title: "Menu",
  description:
    "Explore Bella Cafe's specialty coffee, cold beverages, artisanal breakfast, wood-fired pasta & pizza, snacks, and desserts in Gomti Nagar, Lucknow.",
};

export default function MenuPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="paper-grain pt-20">
        <MenuSection />
      </main>
      <Footer />
      <WhatsAppWidget />
    </>
  );
}
