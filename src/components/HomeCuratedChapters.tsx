"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { useSmoothScroll } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

const CHAPTERS = [
  {
    eyebrow: "01 / Kitchen & Espresso Bar",
    title: "The Bella Menu",
    description:
      "Single-origin pour-overs, roasted hazelnut lattes, laminated pastries, and wood-fired plates.",
    href: "/menu",
    cta: "Explore the Menu",
    image: "/images/menu/cappuccino.jpg",
    alt: "Classic Italian cappuccino with rosetta microfoam at Bella Cafe",
  },
  {
    eyebrow: "02 / Philosophy & Spaces",
    title: "Our Story & Gallery",
    description:
      "Warm morning light, quiet window corners, and unhurried conversations in Gomti Nagar.",
    href: "/story",
    cta: "Read Our Story",
    image: "/images/story-pouring.jpg",
    alt: "Barista pouring steamed milk into a handmade ceramic cup",
  },
  {
    eyebrow: "03 / Gomti Nagar, Lucknow",
    title: "Reserve & Visit",
    description:
      "Request a table for brunch or evening coffee, check opening hours, and get directions.",
    href: "/visit",
    cta: "Plan Your Visit",
    image: "/images/gallery-evening.jpg",
    alt: "Warm amber evening ambience inside Bella Cafe",
  },
];

export function HomeCuratedChapters() {
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion } = useSmoothScroll();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const headings = sectionRef.current!.querySelectorAll("[data-chapter-heading]");
      gsap.fromTo(
        headings,
        { yPercent: 100, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 82%",
            once: true,
          },
        }
      );

      const cards = sectionRef.current!.querySelectorAll("[data-chapter-card]");
      gsap.fromTo(
        cards,
        { y: 36, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.9,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: {
            trigger: cards[0],
            start: "top 85%",
            once: true,
          },
        }
      );

      const images = sectionRef.current!.querySelectorAll("[data-chapter-img]");
      gsap.fromTo(
        images,
        { clipPath: "inset(12% 0% 0% 0%)", scale: 1.07 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          scale: 1,
          duration: 1.1,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: {
            trigger: cards[0],
            start: "top 85%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="py-24 sm:py-32 bg-ivory text-charcoal border-t border-hairline"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-hairline">
          <div>
            <div className="overflow-hidden">
              <p
                data-chapter-heading
                className="text-[11px] uppercase tracking-[0.28em] text-olive font-semibold"
              >
                Continue Exploring
              </p>
            </div>
            <div className="overflow-hidden">
              <h2
                data-chapter-heading
                className="mt-3 font-serif text-4xl sm:text-5xl font-normal text-espresso"
              >
                Four Ways Into Bella
              </h2>
            </div>
          </div>
          <p
            data-chapter-heading
            className="text-sm text-espresso-muted max-w-md"
          >
            Discover our seasonal menu, step inside our spaces, or request a table for your next visit.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-10">
          {CHAPTERS.map((chapter) => (
            <Link
              key={chapter.href}
              href={chapter.href}
              data-chapter-card
              className="group flex flex-col rounded-2xl overflow-hidden border border-hairline bg-ivory-deep/40 hover:border-espresso hover:-translate-y-1 transition-all duration-500"
            >
              <div
                data-chapter-img
                className="relative aspect-[4/3] overflow-hidden bg-ivory-deep"
              >
                <Image
                  src={chapter.image}
                  alt={chapter.alt}
                  fill
                  quality={75}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              <div className="p-7 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-terracotta font-semibold">
                    {chapter.eyebrow}
                  </p>
                  <h3 className="mt-2 font-serif text-3xl text-espresso">
                    {chapter.title}
                  </h3>
                  <p className="mt-3 text-sm text-espresso-muted leading-relaxed">
                    {chapter.description}
                  </p>
                </div>

                <span className="mt-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-espresso group-hover:text-terracotta transition-colors">
                  {chapter.cta}
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
