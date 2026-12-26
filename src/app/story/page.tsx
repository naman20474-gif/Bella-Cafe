import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { StorySection } from "@/components/StorySection";
import { GallerySection } from "@/components/GallerySection";
import { Footer } from "@/components/Footer";
import { WhatsAppWidget } from "@/components/WhatsAppWidget";

export const metadata: Metadata = {
  title: "Our Story & Gallery",
  description:
    "Discover the atmosphere, coffee craft, and European-inspired interiors of Bella Cafe in Gomti Nagar, Lucknow.",
};

export default function StoryPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="paper-grain pt-20">
        <StorySection />
        <GallerySection />
      </main>
      <Footer />
      <WhatsAppWidget />
    </>
  );
}
