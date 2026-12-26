"use client";

import React, { useEffect, useState } from "react";
import { CAFE_CONFIG } from "@/config/cafe";
import { fetchPromoBanner } from "@/lib/cafe-service";
import type { PromoBanner } from "@/types/cafe";

export function PromoBannerStrip() {
  const [banner, setBanner] = useState<PromoBanner>(CAFE_CONFIG.defaultBanner);

  useEffect(() => {
    fetchPromoBanner().then(setBanner);
  }, []);

  if (!banner.active) return null;

  return (
    <div className="bg-olive text-ivory border-b border-ivory/15 px-6 py-3">
      <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
          <span className="uppercase tracking-[0.22em] font-semibold text-gold">
            {banner.title}
          </span>
          <span className="opacity-85">{banner.subtitle}</span>
        </div>
        {banner.ctaLabel && banner.ctaHref && (
          <a
            href={banner.ctaHref.startsWith("#") ? `/menu` : banner.ctaHref}
            className="uppercase tracking-[0.2em] underline underline-offset-4 hover:text-gold transition-colors shrink-0"
          >
            {banner.ctaLabel}
          </a>
        )}
      </div>
    </div>
  );
}
