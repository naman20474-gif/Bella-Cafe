"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Star } from "lucide-react";
import { CAFE_CONFIG } from "@/config/cafe";
import { useSmoothScroll } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

export function HomeReviewsSection() {
  const { rating, totalCount, items } = CAFE_CONFIG.googleReviews;
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion } = useSmoothScroll();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const headers = sectionRef.current!.querySelectorAll("[data-review-head]");
      gsap.fromTo(
        headers,
        { yPercent: 80, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 82%",
            once: true,
          },
        }
      );

      const cards = sectionRef.current!.querySelectorAll("[data-review-card]");
      gsap.fromTo(
        cards,
        { y: 28, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.85,
          stagger: 0.12,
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
      aria-label="Guest Reviews"
      className="py-24 sm:py-32 bg-ivory-deep/65 text-charcoal border-t border-hairline"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-hairline">
          <div>
            <div className="overflow-hidden">
              <p
                data-review-head
                className="text-[11px] uppercase tracking-[0.28em] text-olive font-semibold"
              >
                Guest Reflections
              </p>
            </div>
            <div className="overflow-hidden">
              <h2
                data-review-head
                className="mt-3 font-serif text-4xl sm:text-5xl font-normal text-espresso"
              >
                Voices From Gomti Nagar
              </h2>
            </div>
          </div>

          <div
            data-review-head
            className="flex items-center gap-4 rounded-2xl border border-hairline bg-ivory px-5 py-3 self-start md:self-auto"
          >
            <div className="flex items-center gap-1 text-espresso">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className="w-3.5 h-3.5 fill-gold text-gold"
                  aria-hidden="true"
                />
              ))}
            </div>
            <div className="text-xs">
              <span className="font-serif text-xl font-medium text-espresso">
                {rating}
              </span>
              <span className="ml-2 text-espresso-muted">
                based on {totalCount} Google reviews
              </span>
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-10">
          {items.map((review) => (
            <article
              key={review.id}
              data-review-card
              className="flex flex-col justify-between rounded-2xl border border-hairline bg-ivory p-8 hover:-translate-y-1 hover:border-espresso/40 transition-all duration-500"
            >
              <div>
                <div className="flex items-center gap-1 mb-5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-3.5 h-3.5 fill-gold text-gold"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <blockquote className="font-serif text-xl sm:text-2xl leading-relaxed text-espresso font-normal">
                  &ldquo;{review.quote}&rdquo;
                </blockquote>
              </div>

              <div className="mt-8 pt-5 border-t border-hairline flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-espresso">{review.author}</p>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-olive mt-0.5">
                    {review.badge}
                  </p>
                </div>
                <span className="text-espresso-muted">{review.timeframe}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
