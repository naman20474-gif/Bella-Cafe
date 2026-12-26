"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight } from "lucide-react";
import { MagneticButton } from "./MagneticButton";
import { useSmoothScroll } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useSmoothScroll();

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.15 });

      tl.fromTo(
        imageWrapRef.current,
        { scale: 1.08 },
        { scale: 1, duration: 1.5, ease: "power3.out" }
      )
        .fromTo(
          [line1Ref.current, line2Ref.current],
          { yPercent: 105, autoAlpha: 0 },
          {
            yPercent: 0,
            autoAlpha: 1,
            duration: 0.9,
            stagger: 0.12,
            ease: "power3.out",
          },
          "-=1.0"
        )
        .fromTo(
          subRef.current,
          { y: 18, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.7, ease: "power2.out" },
          "-=0.45"
        )
        .fromTo(
          ctaRef.current,
          { y: 16, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.65, ease: "power2.out" },
          "-=0.4"
        );

      gsap.to(imageWrapRef.current, {
        yPercent: 14,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[100svh] w-full overflow-hidden bg-espresso text-ivory flex items-end"
    >
      {/* Background Photography with subtle parallax */}
      <div
        ref={imageWrapRef}
        className="absolute inset-0 will-change-transform"
      >
        <Image
          src="/images/hero-cafe.jpg"
          alt="Warm sunlit European-inspired interior at Bella Cafe, Gomti Nagar, Lucknow"
          fill
          preload
          fetchPriority="high"
          loading="eager"
          decoding="sync"
          quality={88}
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(23,22,19,0.46) 0%, rgba(50,32,23,0.3) 45%, rgba(23,22,19,0.82) 100%)",
          }}
        />
      </div>

      {/* Editorial Foreground */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 lg:px-12 pb-16 sm:pb-24 pt-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8">
            <p className="mb-5 text-[11px] uppercase tracking-[0.32em] text-gold font-medium">
              Gomti Nagar, Lucknow
            </p>

            <h1 className="font-serif text-5xl sm:text-7xl lg:text-[84px] leading-[0.98] tracking-[-0.015em] font-normal">
              <span className="block overflow-hidden">
                <span ref={line1Ref} className="block">
                  Good Coffee.
                </span>
              </span>
              <span className="block overflow-hidden mt-1">
                <span ref={line2Ref} className="block italic font-light text-ivory/95">
                  Beautiful Moments.
                </span>
              </span>
            </h1>
          </div>

          <div className="lg:col-span-4 lg:pb-2">
            <p
              ref={subRef}
              className="text-base sm:text-lg leading-relaxed text-ivory/85 font-light max-w-sm"
            >
              A little escape from the everyday, in the heart of Lucknow.
            </p>

            <div
              ref={ctaRef}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <MagneticButton
                onClick={() => router.push("/menu")}
                className="bg-ivory text-espresso px-7 py-3.5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-gold hover:text-espresso"
              >
                Explore Our Menu
                <ArrowDownRight className="ml-2 w-4 h-4" />
              </MagneticButton>

              <MagneticButton
                onClick={() => router.push("/visit#reserve")}
                className="border border-ivory/50 text-ivory px-7 py-3.5 text-xs uppercase tracking-[0.2em] font-medium hover:bg-ivory/10"
              >
                Reserve a Table
              </MagneticButton>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="mt-14 hidden sm:flex items-center gap-4 text-[11px] uppercase tracking-[0.28em] text-ivory/65">
          <span className="block w-12 h-px bg-ivory/40 relative overflow-hidden">
            <span className="block w-full h-full bg-gold animate-pulse" />
          </span>
          <span>Scroll to experience</span>
        </div>
      </div>
    </section>
  );
}
