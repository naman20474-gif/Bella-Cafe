"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, Phone } from "lucide-react";
import { CAFE_CONFIG } from "@/config/cafe";
import { fetchBusinessHours } from "@/lib/cafe-service";
import type { BusinessHour } from "@/types/cafe";

export function VisitSection() {
  const [hours, setHours] = useState<BusinessHour[]>(CAFE_CONFIG.defaultHours);

  useEffect(() => {
    fetchBusinessHours().then(setHours);
  }, []);

  return (
    <section
      id="visit"
      className="py-24 sm:py-32 bg-ivory-deep/70 text-espresso border-t border-hairline"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
          {/* Location Details */}
          <div className="lg:col-span-5 space-y-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.28em] text-olive font-semibold">
                Find Us
              </p>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-normal">
                Visit Bella Cafe
              </h2>
            </div>

            <div className="space-y-7 text-sm">
              <div className="flex items-start gap-4 pb-6 border-b border-hairline">
                <MapPin className="w-4 h-4 text-terracotta mt-1 shrink-0" />
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-espresso-muted">
                    Address
                  </p>
                  <p className="mt-1.5 text-base font-medium text-espresso">
                    {CAFE_CONFIG.brand.name}, {CAFE_CONFIG.location.addressLine1}
                  </p>
                  <p className="text-espresso-muted">{CAFE_CONFIG.location.addressLine2}</p>
                  <p className="mt-1.5 text-[11px] text-espresso-muted/80">
                    {CAFE_CONFIG.location.addressVerifiedNote}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 pb-6 border-b border-hairline">
                <Clock className="w-4 h-4 text-terracotta mt-1 shrink-0" />
                <div className="w-full">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-espresso-muted">
                    Opening Hours
                  </p>
                  <div className="mt-2 space-y-1.5">
                    {hours.map((row) => (
                      <div
                        key={row.day}
                        className="flex items-center justify-between gap-4 text-espresso"
                      >
                        <span>{row.day}</span>
                        <span className="text-espresso-muted">
                          {row.closed ? "Closed" : `${row.open} – ${row.close}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4 pb-6 border-b border-hairline">
                <Phone className="w-4 h-4 text-terracotta mt-1 shrink-0" />
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-espresso-muted">
                    Telephone
                  </p>
                  <p className="mt-1.5 text-base text-espresso">
                    {CAFE_CONFIG.contact.phoneDisplay}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4 text-terracotta mt-1 shrink-0"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-espresso-muted">
                    Instagram
                  </p>
                  <a
                    href={CAFE_CONFIG.contact.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1.5 text-base text-espresso hover:text-terracotta transition-colors"
                  >
                    {CAFE_CONFIG.contact.instagramHandle}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <a
                href={CAFE_CONFIG.location.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-espresso text-ivory px-7 py-3.5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-terracotta transition-colors"
              >
                Get Directions
                <ArrowUpRight className="w-4 h-4" />
              </a>

              <Link
                href="/visit#reserve"
                className="inline-flex items-center rounded-full border border-espresso px-7 py-3.5 text-xs uppercase tracking-[0.2em] font-medium text-espresso hover:bg-espresso hover:text-ivory transition-colors"
              >
                Reserve a Table
              </Link>
            </div>
          </div>

          {/* Google Maps Embed */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/11] w-full rounded-2xl border border-hairline bg-ivory overflow-hidden">
              <iframe
                title="Bella Cafe, Gomti Nagar, Lucknow on Google Maps"
                src={CAFE_CONFIG.location.googleMapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full border-0 grayscale-[25%] contrast-[1.02]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
