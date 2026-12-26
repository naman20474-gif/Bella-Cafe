"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BellaLogo } from "./BellaLogo";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Menu", href: "/menu" },
  { label: "Our Story", href: "/story" },
  { label: "Visit & Reserve", href: "/visit" },
];

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solidHeader = !isHome || scrolled;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        solidHeader
          ? "bg-ivory border-b border-hairline text-espresso py-3.5"
          : "bg-transparent text-ivory py-6"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-12">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          aria-label="Bella Cafe Home"
          className="inline-flex items-center"
        >
          <BellaLogo size={36} />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-10"
        >
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-xs uppercase tracking-[0.2em] font-medium transition-opacity pb-1 border-b ${
                  active
                    ? solidHeader
                      ? "border-terracotta opacity-100"
                      : "border-gold opacity-100"
                    : "border-transparent opacity-80 hover:opacity-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-6">
          <Link
            href="/visit#reserve"
            className={`px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-medium border transition-colors duration-300 ${
              solidHeader
                ? "border-espresso bg-espresso text-ivory hover:bg-terracotta hover:border-terracotta"
                : "border-ivory/60 text-ivory hover:bg-ivory hover:text-espresso"
            }`}
          >
            Reserve a Table
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="md:hidden p-2"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-x-0 top-[60px] bottom-0 bg-ivory text-espresso border-t border-hairline z-40 px-6 py-10 flex flex-col justify-between">
          <nav className="flex flex-col gap-6" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="font-serif text-3xl tracking-wide border-b border-hairline pb-4"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/visit#reserve"
            onClick={() => setMobileOpen(false)}
            className="w-full py-4 rounded-full text-center bg-espresso text-ivory text-xs uppercase tracking-[0.2em] font-medium"
          >
            Reserve a Table
          </Link>
        </div>
      )}
    </header>
  );
}
