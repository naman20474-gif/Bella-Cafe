-- Bella Cafe, Gomti Nagar, Lucknow — Supabase PostgreSQL Schema & RLS Policies
-- Run this in your Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Menu Items
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in (
    'Signature Coffee',
    'Cold Beverages',
    'Breakfast',
    'Pasta & Pizza',
    'Snacks',
    'Desserts'
  )),
  description text not null,
  price_inr integer not null check (price_inr >= 0),
  is_veg boolean not null default true,
  is_available boolean not null default true,
  is_featured boolean not null default false,
  image_url text not null,
  is_sample_data boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Table Reservations
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  reservation_date date not null,
  preferred_time text not null,
  guests integer not null check (guests >= 1 and guests <= 20),
  special_requests text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  source text not null default 'web' check (source in ('web', 'whatsapp')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Gallery Images
create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in (
    'Interiors',
    'Signature Dishes',
    'Coffee Craft',
    'Seating',
    'Evening Ambience'
  )),
  caption text not null,
  image_url text not null,
  aspect text not null default 'landscape' check (aspect in ('portrait', 'landscape', 'square')),
  is_conceptual boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Cafe Settings (Business Hours & Promotional Banners)
create table if not exists public.cafe_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.menu_items enable row level security;
alter table public.reservations enable row level security;
alter table public.gallery_images enable row level security;
alter table public.cafe_settings enable row level security;

-- Public Read Policies
create policy "Public can read menu items"
  on public.menu_items for select
  using (true);

create policy "Public can read gallery images"
  on public.gallery_images for select
  using (true);

create policy "Public can read cafe settings"
  on public.cafe_settings for select
  using (true);

-- Public Reservation Submission (strictly pending status only)
create policy "Public can submit pending reservations"
  on public.reservations for insert
  with check (status = 'pending');

-- Authenticated Admin Policies (Create admin user in Supabase Auth)
create policy "Authenticated admins manage menu items"
  on public.menu_items for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated admins manage reservations"
  on public.reservations for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated admins manage gallery images"
  on public.gallery_images for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated admins manage cafe settings"
  on public.cafe_settings for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Storage bucket for uploaded gallery & menu images
insert into storage.buckets (id, name, public)
values ('cafe-assets', 'cafe-assets', true)
on conflict (id) do nothing;

create policy "Public can view cafe assets"
  on storage.objects for select
  using (bucket_id = 'cafe-assets');

create policy "Authenticated admins can upload cafe assets"
  on storage.objects for insert
  with check (bucket_id = 'cafe-assets' and auth.role() = 'authenticated');

create policy "Authenticated admins can delete cafe assets"
  on storage.objects for delete
  using (bucket_id = 'cafe-assets' and auth.role() = 'authenticated');
