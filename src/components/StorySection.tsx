"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSmoothScroll } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

export function StorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const backImgRef = useRef<HTMLDivElement>(null);
  const frontImgRef = useRef<HTMLDivElement>(null);
  const textGroupRef = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useSmoothScroll();

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      if (backImgRef.current) {
        gsap.fromTo(
          backImgRef.current,
          { scale: 1.03 },
          {
            scale: 1,
            duration: 1.0,
            ease: "power3.out",
            scrollTrigger: {
              trigger: backImgRef.current,
              start: "top 90%",
              once: true,
            },
          }
        );
      }

      if (frontImgRef.current) {
        gsap.fromTo(
          frontImgRef.current,
          { clipPath: "inset(16% 0% 0% 0%)", scale: 1.08 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            scale: 1,
            duration: 1.15,
            delay: 0.15,
            ease: "power3.out",
            scrollTrigger: {
              trigger: frontImgRef.current,
              start: "top 86%",
              once: true,
            },
          }
        );
      }

      if (textGroupRef.current) {
        const reveals = textGroupRef.current.querySelectorAll("[data-story-reveal]");
        gsap.fromTo(
          reveals,
          { yPercent: 35, autoAlpha: 0 },
          {
            yPercent: 0,
            autoAlpha: 1,
            duration: 0.85,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: textGroupRef.current,
              start: "top 80%",
              once: true,
            },
          }
        );
      }

      gsap.fromTo(
        backImgRef.current,
        { y: 30 },
        {
          y: -30,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        frontImgRef.current,
        { y: 60 },
        {
          y: -25,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="story"
      ref={sectionRef}
      className="py-24 sm:py-36 bg-espresso text-ivory overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          {/* Asymmetrical Overlapping Photography */}
          <div className="lg:col-span-6 relative pb-12 sm:pb-20">
            <div
              ref={backImgRef}
              className="relative w-[82%] aspect-[4/5] rounded-2xl overflow-hidden border border-ivory/15"
            >
              <Image
                src="/images/bella-philosophy-2.jpg"
                alt="Curved espresso bar and sculptural warm lighting inside Bella Cafe, Gomti Nagar"
                fill
                preload
                fetchPriority="high"
                loading="eager"
                decoding="sync"
                quality={75}
                sizes="(max-width: 1024px) 82vw, 40vw"
                className="object-cover"
              />
            </div>

            <div
              ref={frontImgRef}
              className="relative sm:absolute sm:right-0 sm:bottom-0 mt-6 sm:mt-0 w-[72%] sm:w-[56%] ml-auto aspect-[4/3] rounded-2xl overflow-hidden border-4 border-espresso shadow-2xl"
            >
              <Image
                src="/images/real-gallery/bella-actual-gallery/bella-latte.webp"
                alt="Signature Bella Cafe latte with rosetta microfoam"
                fill
                quality={75}
                sizes="(max-width: 640px) 72vw, (max-width: 1024px) 56vw, 28vw"
                className="object-cover"
              />
            </div>
          </div>

          {/* Editorial Narrative */}
          <div ref={textGroupRef} className="lg:col-span-6 lg:pl-8 space-y-8">
            <div className="overflow-hidden">
              <p
                data-story-reveal
                className="text-[11px] uppercase tracking-[0.3em] text-gold font-medium"
              >
                Our Philosophy
              </p>
            </div>

            <div className="overflow-hidden">
              <h2
                data-story-reveal
                className="font-serif text-4xl sm:text-6xl leading-[1.06] font-normal text-ivory"
              >
                More Than Just a Cup of{" "}
                <span className="italic font-light text-gold">Coffee.</span>
              </h2>
            </div>

            <div className="space-y-5 text-base leading-relaxed text-ivory/80 font-light max-w-xl">
              <p data-story-reveal>
                Bella Cafe was imagined as a quiet pause in Gomti Nagar — a sunlit room
                where the pace of Lucknow softens into warm conversation, unhurried
                mornings, and the gentle hum of an espresso bar.
              </p>
              <p data-story-reveal>
                Whether you arrive early with a book by the window, gather with friends
                over wood-fired plates, or linger into the amber glow of evening, every
                detail is shaped around genuine hospitality and comfort.
              </p>
            </div>

            <div
              data-story-reveal
              className="pt-6 border-t border-ivory/15 grid grid-cols-2 gap-8 max-w-md"
            >
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-gold">
                  Atmosphere
                </p>
                <p className="mt-2 font-serif text-xl text-ivory">
                  Warm Light &amp; Quiet Corners
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-gold">
                  Hospitality
                </p>
                <p className="mt-2 font-serif text-xl text-ivory">
                  Crafted for Conversation
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
