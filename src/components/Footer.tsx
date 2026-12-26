"use client";

import React from "react";
import Link from "next/link";
import { CAFE_CONFIG } from "@/config/cafe";
import { BellaLogo } from "./BellaLogo";

export function Footer() {
  return (
    <footer className="bg-espresso text-ivory border-t border-ivory/15 py-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-ivory/15">
          <div className="md:col-span-5">
            <BellaLogo size={44} showTagline className="text-ivory" />
            <p className="mt-5 text-sm text-ivory/75 max-w-sm leading-relaxed">
              {CAFE_CONFIG.brand.tagline}
            </p>
          </div>

          <div className="md:col-span-3 space-y-3 text-xs">
            <p className="uppercase tracking-[0.24em] text-gold font-semibold">
              Explore
            </p>
            <ul className="space-y-2 text-ivory/80">
              <li>
                <Link href="/" className="hover:text-ivory transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/menu" className="hover:text-ivory transition-colors">
                  The Menu
                </Link>
              </li>
              <li>
                <Link href="/story" className="hover:text-ivory transition-colors">
                  Our Story &amp; Gallery
                </Link>
              </li>
              <li>
                <Link href="/visit" className="hover:text-ivory transition-colors">
                  Reserve &amp; Visit
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3 text-xs">
            <p className="uppercase tracking-[0.24em] text-gold font-semibold">
              Location
            </p>
            <p className="text-ivory/80 leading-relaxed">
              {CAFE_CONFIG.brand.name}, {CAFE_CONFIG.location.addressLine1}
              <br />
              {CAFE_CONFIG.location.addressLine2}
            </p>
            <p className="text-ivory/75 pt-1">
              {CAFE_CONFIG.contact.phoneDisplay}
            </p>
            <p className="pt-1">
              <a
                href={CAFE_CONFIG.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ivory/80 hover:text-gold transition-colors"
              >
                Instagram: {CAFE_CONFIG.contact.instagramHandle}
              </a>
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] text-ivory/60">
          <p>
            &copy; {new Date().getFullYear()} Bella Cafe, Gomti Nagar, Lucknow.
          </p>
          <p>
            Sample menu items, pricing, and conceptual photography are clearly marked and configurable.
          </p>
        </div>
      </div>
    </footer>
  );
}
