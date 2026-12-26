import { CAFE_CONFIG } from "@/config/cafe";
import { SAMPLE_GALLERY_IMAGES } from "@/data/gallery";
import { SAMPLE_MENU_ITEMS } from "@/data/menu";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type {
  BusinessHour,
  GalleryImage,
  MenuItem,
  PromoBanner,
  Reservation,
  ReservationStatus,
} from "@/types/cafe";

const STORAGE_KEYS = {
  menu: "bella_demo_menu_v1",
  reservations: "bella_demo_reservations_v1",
  hours: "bella_demo_hours_v1",
  banner: "bella_demo_banner_v1",
  gallery: "bella_demo_gallery_v1",
};

function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

export async function fetchMenuItems(): Promise<MenuItem[]> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("menu_items")
      .select("*")
      .order("sort_order", { ascending: true });
    if (!error && data && data.length > 0) {
      return data.map((row) => ({
        id: row.id,
        name: row.name,
        category: row.category,
        description: row.description,
        priceInr: row.price_inr,
        isVeg: row.is_veg,
        isAvailable: row.is_available,
        isFeatured: row.is_featured,
        imageUrl: row.image_url,
        isSampleData: row.is_sample_data,
        sortOrder: row.sort_order,
      }));
    }
  }
  return readLocal<MenuItem[]>(STORAGE_KEYS.menu, SAMPLE_MENU_ITEMS);
}

export async function saveMenuItem(item: MenuItem): Promise<MenuItem[]> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    await supabase.from("menu_items").upsert({
      id: item.id,
      name: item.name,
      category: item.category,
      description: item.description,
      price_inr: item.priceInr,
      is_veg: item.isVeg,
      is_available: item.isAvailable,
      is_featured: item.isFeatured,
      image_url: item.imageUrl,
      is_sample_data: item.isSampleData,
      sort_order: item.sortOrder,
    });
    return fetchMenuItems();
  }
  const current = readLocal<MenuItem[]>(STORAGE_KEYS.menu, SAMPLE_MENU_ITEMS);
  const exists = current.some((m) => m.id === item.id);
  const next = exists
    ? current.map((m) => (m.id === item.id ? item : m))
    : [...current, item];
  writeLocal(STORAGE_KEYS.menu, next);
  return next;
}

export async function deleteMenuItem(id: string): Promise<MenuItem[]> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    await supabase.from("menu_items").delete().eq("id", id);
    return fetchMenuItems();
  }
  const current = readLocal<MenuItem[]>(STORAGE_KEYS.menu, SAMPLE_MENU_ITEMS);
  const next = current.filter((m) => m.id !== id);
  writeLocal(STORAGE_KEYS.menu, next);
  return next;
}

export async function submitReservation(
  input: Omit<Reservation, "id" | "status" | "createdAt">
): Promise<{ reservation: Reservation; mode: "supabase" | "demo" }> {
  const newReservation: Reservation = {
    ...input,
    id: crypto.randomUUID(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { error } = await supabase.from("reservations").insert({
      id: newReservation.id,
      customer_name: newReservation.customerName,
      phone: newReservation.phone,
      reservation_date: newReservation.reservationDate,
      preferred_time: newReservation.preferredTime,
      guests: newReservation.guests,
      special_requests: newReservation.specialRequests || null,
      status: "pending",
      source: newReservation.source,
    });
    if (!error) {
      return { reservation: newReservation, mode: "supabase" };
    }
  }

  const current = readLocal<Reservation[]>(STORAGE_KEYS.reservations, []);
  writeLocal(STORAGE_KEYS.reservations, [newReservation, ...current]);
  return { reservation: newReservation, mode: "demo" };
}

export async function fetchReservations(): Promise<Reservation[]> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("reservations")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) {
      return data.map((row) => ({
        id: row.id,
        customerName: row.customer_name,
        phone: row.phone,
        reservationDate: row.reservation_date,
        preferredTime: row.preferred_time,
        guests: row.guests,
        specialRequests: row.special_requests ?? undefined,
        status: row.status,
        source: row.source,
        createdAt: row.created_at,
      }));
    }
  }
  return readLocal<Reservation[]>(STORAGE_KEYS.reservations, []);
}

export async function updateReservationStatus(
  id: string,
  status: ReservationStatus
): Promise<Reservation[]> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    await supabase.from("reservations").update({ status }).eq("id", id);
    return fetchReservations();
  }
  const current = readLocal<Reservation[]>(STORAGE_KEYS.reservations, []);
  const next = current.map((r) => (r.id === id ? { ...r, status } : r));
  writeLocal(STORAGE_KEYS.reservations, next);
  return next;
}

export async function fetchBusinessHours(): Promise<BusinessHour[]> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("cafe_settings")
      .select("value")
      .eq("key", "business_hours")
      .single();
    if (!error && data?.value) {
      return data.value as BusinessHour[];
    }
  }
  return readLocal<BusinessHour[]>(STORAGE_KEYS.hours, CAFE_CONFIG.defaultHours);
}

export async function saveBusinessHours(hours: BusinessHour[]): Promise<BusinessHour[]> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    await supabase
      .from("cafe_settings")
      .upsert({ key: "business_hours", value: hours });
    return hours;
  }
  writeLocal(STORAGE_KEYS.hours, hours);
  return hours;
}

export async function fetchPromoBanner(): Promise<PromoBanner> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("cafe_settings")
      .select("value")
      .eq("key", "promo_banner")
      .single();
    if (!error && data?.value) {
      return data.value as PromoBanner;
    }
  }
  return readLocal<PromoBanner>(STORAGE_KEYS.banner, CAFE_CONFIG.defaultBanner);
}

export async function savePromoBanner(banner: PromoBanner): Promise<PromoBanner> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    await supabase
      .from("cafe_settings")
      .upsert({ key: "promo_banner", value: banner });
    return banner;
  }
  writeLocal(STORAGE_KEYS.banner, banner);
  return banner;
}

export async function fetchGalleryImages(): Promise<GalleryImage[]> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("gallery_images")
      .select("*")
      .order("sort_order", { ascending: true });
    if (!error && data && data.length > 0) {
      return data.map((row) => ({
        id: row.id,
        title: row.title,
        category: row.category,
        caption: row.caption,
        imageUrl: row.image_url,
        aspect: row.aspect,
        isConceptual: row.is_conceptual,
      }));
    }
  }
  return readLocal<GalleryImage[]>(STORAGE_KEYS.gallery, SAMPLE_GALLERY_IMAGES);
}

export async function saveGalleryImage(image: GalleryImage): Promise<GalleryImage[]> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    await supabase.from("gallery_images").upsert({
      id: image.id,
      title: image.title,
      category: image.category,
      caption: image.caption,
      image_url: image.imageUrl,
      aspect: image.aspect,
      is_conceptual: image.isConceptual,
    });
    return fetchGalleryImages();
  }
  const current = readLocal<GalleryImage[]>(STORAGE_KEYS.gallery, SAMPLE_GALLERY_IMAGES);
  const next = [image, ...current];
  writeLocal(STORAGE_KEYS.gallery, next);
  return next;
}

export async function deleteGalleryImage(id: string): Promise<GalleryImage[]> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    await supabase.from("gallery_images").delete().eq("id", id);
    return fetchGalleryImages();
  }
  const current = readLocal<GalleryImage[]>(STORAGE_KEYS.gallery, SAMPLE_GALLERY_IMAGES);
  const next = current.filter((g) => g.id !== id);
  writeLocal(STORAGE_KEYS.gallery, next);
  return next;
}

export function getDataMode(): "supabase" | "demo" {
  return isSupabaseConfigured() ? "supabase" : "demo";
}
