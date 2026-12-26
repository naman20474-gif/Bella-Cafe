"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { BellaMark } from "./BellaLogo";

export function Preloader() {
  const [visible, setVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const cupGroupRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);
  const streamRef = useRef<SVGPathElement>(null);
  const streamHighlightRef = useRef<SVGPathElement>(null);
  const liquidClipRectRef = useRef<SVGRectElement>(null);
  const cremaRef = useRef<SVGEllipseElement>(null);
  const ripple1Ref = useRef<SVGEllipseElement>(null);
  const ripple2Ref = useRef<SVGEllipseElement>(null);
  const steamRefs = useRef<(SVGPathElement | null)[]>([]);
  const wordRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alreadySeen = window.sessionStorage.getItem("bella_brew_preloader_v2");

    if (prefersReduced || alreadySeen) {
      return;
    }

    window.sessionStorage.setItem("bella_brew_preloader_v2", "1");
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!visible) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => setVisible(false),
      });

      // Phase 1: Arrival (0 - 400ms)
      tl.fromTo(
        cupGroupRef.current,
        { y: 18, scale: 0.95, autoAlpha: 0, transformOrigin: "50% 65%" },
        { y: 0, scale: 1, autoAlpha: 1, duration: 0.4, ease: "power3.out" },
        0
      ).fromTo(
        shadowRef.current,
        { scaleX: 0.85, autoAlpha: 0, transformOrigin: "50% 50%" },
        { scaleX: 1, autoAlpha: 1, duration: 0.4, ease: "power2.out" },
        0
      );

      // Phase 2: Brewing (400 - 1200ms)
      if (streamRef.current && streamHighlightRef.current) {
        const len = streamRef.current.getTotalLength();
        gsap.set([streamRef.current, streamHighlightRef.current], {
          strokeDasharray: len,
          strokeDashoffset: len,
          autoAlpha: 1,
        });

        // Stream descends into cup
        tl.to(
          [streamRef.current, streamHighlightRef.current],
          { strokeDashoffset: 0, duration: 0.3, ease: "power2.in" },
          0.4
        );

        // Stream tapers off cleanly at end of pour
        tl.to(
          [streamRef.current, streamHighlightRef.current],
          { strokeDashoffset: -len, autoAlpha: 0, duration: 0.25, ease: "power2.out" },
          1.05
        );
      }

      // Gradually rising espresso & caramel crema surface
      if (liquidClipRectRef.current) {
        tl.fromTo(
          liquidClipRectRef.current,
          { attr: { y: 182, height: 0 } },
          { attr: { y: 124, height: 58 }, duration: 0.72, ease: "power2.inOut" },
          0.48
        );
      }

      if (cremaRef.current) {
        tl.fromTo(
          cremaRef.current,
          { attr: { cy: 174, rx: 22, ry: 4 }, autoAlpha: 0 },
          {
            attr: { cy: 128, rx: 38, ry: 7.5 },
            autoAlpha: 1,
            duration: 0.72,
            ease: "power2.inOut",
          },
          0.48
        );
      }

      // Subtle concentric liquid ripples on surface
      if (ripple1Ref.current && ripple2Ref.current) {
        tl.fromTo(
          ripple1Ref.current,
          { attr: { rx: 4, ry: 1.5 }, autoAlpha: 0.55 },
          { attr: { rx: 30, ry: 6 }, autoAlpha: 0, duration: 0.55, ease: "power1.out" },
          0.62
        ).fromTo(
          ripple2Ref.current,
          { attr: { rx: 4, ry: 1.5 }, autoAlpha: 0.45 },
          { attr: { rx: 26, ry: 5 }, autoAlpha: 0, duration: 0.55, ease: "power1.out" },
          0.84
        );
      }

      // Natural wispy steam curls
      steamRefs.current.forEach((steam, idx) => {
        if (!steam) return;
        tl.fromTo(
          steam,
          { y: 10, autoAlpha: 0, scaleY: 0.85, transformOrigin: "50% 100%" },
          {
            y: -10,
            autoAlpha: 0.38,
            scaleY: 1.05,
            duration: 0.75,
            ease: "sine.inOut",
          },
          0.72 + idx * 0.12
        ).to(
          steam,
          { y: -18, autoAlpha: 0, duration: 0.4, ease: "sine.in" },
          1.45 + idx * 0.08
        );
      });

      // Brand wordmark reveal & seamless exit
      tl.fromTo(
        wordRef.current,
        { yPercent: 105, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.48, ease: "power3.out" },
        0.95
      )
        .fromTo(
          subRef.current,
          { y: 8, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.4, ease: "power2.out" },
          1.1
        )
        .to(containerRef.current, {
          yPercent: -100,
          duration: 0.7,
          ease: "power4.inOut",
          delay: 0.25,
        });
    }, containerRef);

    return () => ctx.revert();
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={containerRef}
      role="status"
      aria-label="Brewing Bella Cafe"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F3ECE0] text-[#3E2920]"
    >
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="absolute top-6 right-6 sm:right-10 text-[10px] uppercase tracking-[0.24em] text-[#3E2920]/55 hover:text-[#3E2920] transition-colors"
      >
        Skip
      </button>

      <div className="relative flex flex-col items-center">
        {/* Handcrafted Ceramic Cup & Espresso Pour */}
        <svg
          width="210"
          height="220"
          viewBox="0 0 210 220"
          fill="none"
          aria-hidden="true"
          className="mb-3"
        >
          <defs>
            <linearGradient id="cupBodyGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FAF6EE" />
              <stop offset="55%" stopColor="#EFE7D8" />
              <stop offset="100%" stopColor="#E1D5C1" />
            </linearGradient>
            <linearGradient id="espressoGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#B77C45" />
              <stop offset="24%" stopColor="#5C3A28" />
              <stop offset="100%" stopColor="#3E2920" />
            </linearGradient>
            <clipPath id="cupInnerClip">
              <ellipse cx="105" cy="128" rx="39" ry="8.5" />
              <path d="M 66 128 C 66 164, 80 180, 105 180 C 130 180, 144 164, 144 128 Z" />
            </clipPath>
            <clipPath id="risingLiquidClip">
              <rect
                ref={liquidClipRectRef}
                x="60"
                y="182"
                width="90"
                height="0"
              />
            </clipPath>
          </defs>

          {/* Soft Natural Table Shadow */}
          <ellipse
            ref={shadowRef}
            cx="105"
            cy="192"
            rx="56"
            ry="7.5"
            fill="rgba(62, 41, 32, 0.14)"
          />

          {/* Subtle Wispy Steam */}
          <path
            ref={(el) => {
              steamRefs.current[0] = el;
            }}
            d="M 92 108 C 89 96, 97 86, 93 74"
            stroke="#B77C45"
            strokeWidth="1.25"
            strokeLinecap="round"
            opacity="0"
          />
          <path
            ref={(el) => {
              steamRefs.current[1] = el;
            }}
            d="M 106 104 C 110 91, 101 80, 106 66"
            stroke="#3E2920"
            strokeWidth="1.15"
            strokeLinecap="round"
            opacity="0"
          />
          <path
            ref={(el) => {
              steamRefs.current[2] = el;
            }}
            d="M 119 109 C 122 97, 115 88, 119 77"
            stroke="#B77C45"
            strokeWidth="1.1"
            strokeLinecap="round"
            opacity="0"
          />

          {/* Ceramic Cup & Saucer */}
          <g ref={cupGroupRef}>
            {/* Saucer */}
            <ellipse
              cx="105"
              cy="183"
              rx="58"
              ry="9"
              fill="#EFE7D8"
              stroke="rgba(62,41,32,0.16)"
              strokeWidth="1"
            />
            <ellipse
              cx="105"
              cy="181.5"
              rx="42"
              ry="5.5"
              fill="none"
              stroke="rgba(183,124,69,0.28)"
              strokeWidth="0.9"
            />

            {/* Cup Handle */}
            <path
              d="M 145 137 C 165 136, 167 162, 143 166"
              stroke="#E6DCCB"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <path
              d="M 145 137 C 165 136, 167 162, 143 166"
              stroke="rgba(62,41,32,0.16)"
              strokeWidth="1"
              strokeLinecap="round"
            />

            {/* Cup Exterior */}
            <path
              d="M 62 128 C 62 167, 79 183, 105 183 C 131 183, 148 167, 148 128 Z"
              fill="url(#cupBodyGrad)"
              stroke="rgba(62,41,32,0.18)"
              strokeWidth="1"
            />

            {/* Subtle Ceramic Rim */}
            <ellipse
              cx="105"
              cy="128"
              rx="43"
              ry="9.5"
              fill="#F8F3EA"
              stroke="rgba(62,41,32,0.18)"
              strokeWidth="1"
            />
            <ellipse
              cx="105"
              cy="128"
              rx="39"
              ry="8"
              fill="#E7DDD0"
            />

            {/* Rising Espresso Liquid inside Cup */}
            <g clipPath="url(#cupInnerClip)">
              <g clipPath="url(#risingLiquidClip)">
                <rect
                  x="62"
                  y="120"
                  width="86"
                  height="65"
                  fill="url(#espressoGrad)"
                />
                <ellipse
                  ref={cremaRef}
                  cx="105"
                  cy="128"
                  rx="38"
                  ry="7.5"
                  fill="#B77C45"
                  opacity="0"
                />
              </g>
            </g>

            {/* Surface Liquid Ripples */}
            <ellipse
              ref={ripple1Ref}
              cx="105"
              cy="128"
              rx="4"
              ry="1.5"
              stroke="#F3ECE0"
              strokeWidth="0.9"
              opacity="0"
            />
            <ellipse
              ref={ripple2Ref}
              cx="105"
              cy="128"
              rx="4"
              ry="1.5"
              stroke="#F3ECE0"
              strokeWidth="0.8"
              opacity="0"
            />

            {/* Delicate Bella Monogram Etched on Cup */}
            <g transform="translate(95, 146)" opacity="0.72">
              <BellaMark size={20} className="text-[#3E2920]" />
            </g>
          </g>

          {/* Espresso Pour Stream */}
          <path
            ref={streamRef}
            d="M 105 14 C 104.5 55, 105.5 92, 105 129"
            stroke="#3E2920"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0"
          />
          <path
            ref={streamHighlightRef}
            d="M 105.7 14 C 105.2 55, 106.2 92, 105.7 129"
            stroke="#B77C45"
            strokeWidth="1.1"
            strokeLinecap="round"
            opacity="0"
          />
        </svg>

        <div className="overflow-hidden">
          <div
            ref={wordRef}
            className="font-serif text-4xl sm:text-5xl tracking-[0.3em] font-normal text-[#3E2920] opacity-0 pl-[0.3em]"
          >
            BELLA
          </div>
        </div>

        <p
          ref={subRef}
          className="mt-2.5 text-[10px] uppercase tracking-[0.28em] text-[#B77C45] font-medium opacity-0"
        >
          Gomti Nagar, Lucknow
        </p>
      </div>
    </div>
  );
}
