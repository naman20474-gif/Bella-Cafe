export type MenuCategory =
  | "Signature Coffee"
  | "Cold Beverages"
  | "Breakfast"
  | "Pasta & Pizza"
  | "Snacks"
  | "Desserts";

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  priceInr: number;
  isVeg: boolean;
  isAvailable: boolean;
  isFeatured: boolean;
  imageUrl: string;
  isSampleData: boolean;
  sortOrder: number;
}

export type ReservationStatus = "pending" | "accepted" | "rejected";

export interface Reservation {
  id: string;
  customerName: string;
  phone: string;
  reservationDate: string;
  preferredTime: string;
  guests: number;
  specialRequests?: string;
  status: ReservationStatus;
  source: "web" | "whatsapp";
  createdAt: string;
}

export interface BusinessHour {
  day: string;
  open: string;
  close: string;
  closed?: boolean;
}

export interface PromoBanner {
  id: string;
  title: string;
  subtitle: string;
  active: boolean;
  ctaLabel?: string;
  ctaHref?: string;
}

export interface GalleryImage {
  id: string;
  title: string;
  category: "Interiors" | "Signature Dishes" | "Coffee Craft" | "Seating" | "Evening Ambience";
  caption: string;
  imageUrl: string;
  aspect: "portrait" | "landscape" | "square";
  isConceptual: boolean;
}
