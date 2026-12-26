import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { CAFE_CONFIG } from "@/config/cafe";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://bellacafelucknow.com";

export const viewport: Viewport = {
  themeColor: "#F5EFE4",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Bella Cafe | Specialty Coffee & European Kitchen in Gomti Nagar, Lucknow",
    template: "%s | Bella Cafe, Lucknow",
  },
  description:
    "Bella Cafe in Gomti Nagar, Lucknow — a warm European-inspired cafe for specialty coffee, artisanal breakfast, wood-fired pizza, and unhurried moments.",
  keywords: [
    "Bella Cafe Lucknow",
    "Best cafe in Gomti Nagar",
    "Specialty coffee Lucknow",
    "European cafe Lucknow",
    "Gomti Nagar coffee shop",
    "Artisanal breakfast Lucknow",
    "Table reservation Bella Cafe",
  ],
  authors: [{ name: "Bella Cafe, Gomti Nagar" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Bella Cafe",
    title: "Bella Cafe — Good Coffee. Beautiful Moments.",
    description:
      "A little escape from the everyday, in the heart of Gomti Nagar, Lucknow.",
    images: [
      {
        url: "/images/hero-cafe.jpg",
        width: 1200,
        height: 800,
        alt: "Bella Cafe interior in warm morning light, Gomti Nagar, Lucknow",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bella Cafe — Gomti Nagar, Lucknow",
    description: "Good Coffee. Beautiful Moments. In the heart of Lucknow.",
    images: ["/images/hero-cafe.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CafeOrCoffeeShop",
    name: CAFE_CONFIG.brand.name,
    description: CAFE_CONFIG.brand.tagline,
    url: siteUrl,
    image: `${siteUrl}/images/hero-cafe.jpg`,
    address: {
      "@type": "PostalAddress",
      streetAddress: CAFE_CONFIG.location.addressLine1,
      addressLocality: CAFE_CONFIG.brand.city,
      addressRegion: CAFE_CONFIG.brand.state,
      postalCode: "226010",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: CAFE_CONFIG.location.coordinates.lat,
      longitude: CAFE_CONFIG.location.coordinates.lng,
    },
    servesCuisine: ["Specialty Coffee", "European", "Italian", "Artisanal Bakery"],
    telephone: CAFE_CONFIG.contact.phoneDisplay,
    sameAs: [CAFE_CONFIG.contact.instagramUrl],
    priceRange: CAFE_CONFIG.brand.priceRange,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: CAFE_CONFIG.googleReviews.rating,
      reviewCount: String(CAFE_CONFIG.googleReviews.totalCount),
    },
    acceptsReservations: "True",
  };

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${manrope.variable} antialiased`}
    >
      <body className="min-h-screen bg-ivory text-espresso font-sans selection:bg-espresso selection:text-ivory">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
