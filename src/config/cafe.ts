import type { BusinessHour, PromoBanner } from "@/types/cafe";

export const CAFE_CONFIG = {
  brand: {
    name: "Bella Cafe",
    wordmark: "BELLA",
    tagline: "A little escape from the everyday, in the heart of Lucknow.",
    neighborhood: "Vikas Khand, Gomti Nagar",
    city: "Lucknow",
    state: "Uttar Pradesh",
    country: "India",
    priceRange: "₹400–1,200 per person",
  },
  location: {
    addressLine1: "3/43, near Shankar Chauraha, Vikaskhand 3, Vikas Khand, Gomti Nagar",
    addressLine2: "Lucknow, Uttar Pradesh 226010, India",
    addressVerifiedNote: "Plus Code: RXXV+CG Lucknow, Uttar Pradesh",
    coordinates: {
      lat: 26.8485746,
      lng: 80.9938338,
    },
    googleMapsEmbedUrl:
      "https://www.google.com/maps?q=3/43,+Vikas+Khand,+Gomti+Nagar,+Lucknow,+Uttar+Pradesh+226010&output=embed",
    googleMapsDirectionsUrl:
      "https://www.google.com/maps/dir/?api=1&destination=3/43,+near+Shankar+Chauraha,+Vikas+Khand,+Gomti+Nagar,+Lucknow,+Uttar+Pradesh+226010",
  },
  contact: {
    phoneDisplay: process.env.NEXT_PUBLIC_CAFE_PHONE_DISPLAY || "+91 91255 33221",
    whatsappNumber: process.env.NEXT_PUBLIC_CAFE_WHATSAPP_NUMBER || "919125533221",
    isPhoneConfigured: true,
    instagramUrl:
      process.env.NEXT_PUBLIC_CAFE_INSTAGRAM_URL ||
      "https://www.instagram.com/bella_cafe_lucknow/",
    instagramHandle: "@bella_cafe_lucknow",
    email: "reservations@bellacafelucknow.example",
  },
  defaultHours: [
    { day: "Monday – Thursday", open: "09:00 AM", close: "11:00 PM" },
    { day: "Friday – Sunday", open: "09:00 AM", close: "11:30 PM" },
  ] as BusinessHour[],
  defaultBanner: {
    id: "seasonal-1",
    title: "Autumn Pour-Over & Evening Bake",
    subtitle: "Sample seasonal highlight — configurable from the Bella Cafe Admin Dashboard.",
    active: false,
    ctaLabel: "Explore Menu",
    ctaHref: "#menu",
  } as PromoBanner,
  googleReviews: {
    rating: "4.9",
    totalCount: 26,
    items: [
      {
        id: "rev-saurabh",
        author: "Saurabh Maurya",
        badge: "Local Guide",
        timeframe: "3 weeks ago",
        quote:
          "Bella cafe has become my favorite place for any gathering. I appreciate the polite service and the calm, peaceful environment. Worth visiting at least once.",
      },
      {
        id: "rev-shyamveer",
        author: "Shyamveer Singh",
        badge: "Google Review",
        timeframe: "3 weeks ago",
        quote:
          "I felt really good coming to this cafe; the environment here is very nice, and the service is also great.",
      },
      {
        id: "rev-suraj",
        author: "Suraj Agrahari",
        badge: "Google Review",
        timeframe: "5 days ago",
        quote:
          "I had a flight from Lucknow to Bengaluru and some time to spare, so my friend took me to this lovely cafe. I really loved the vibe — peaceful, very clean and hygienic, with a beautiful Lucknow touch.",
      },
    ],
  },
  whatsappTemplates: [
    {
      id: "reservation",
      label: "Table Reservation",
      message:
        "Hello Bella Cafe, Gomti Nagar! I would like to request a table reservation.",
    },
    {
      id: "menu",
      label: "Menu Enquiries",
      message:
        "Hello Bella Cafe! I have a question regarding your coffee and food menu.",
    },
    {
      id: "birthday",
      label: "Birthday Celebrations",
      message:
        "Hello Bella Cafe! I would love to enquire about hosting a birthday celebration with you.",
    },
    {
      id: "events",
      label: "Private Events",
      message:
        "Hello Bella Cafe! I am interested in booking a section for a private gathering.",
    },
    {
      id: "general",
      label: "General Enquiries",
      message:
        "Hello Bella Cafe, Gomti Nagar! I have a general enquiry.",
    },
  ],
} as const;

export function buildWhatsAppUrl(message: string): string {
  const cleanNumber = CAFE_CONFIG.contact.whatsappNumber.replace(/[^\d]/g, "");
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
