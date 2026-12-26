"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Search, X } from "lucide-react";
import { MENU_CATEGORIES, SAMPLE_MENU_ITEMS } from "@/data/menu";
import { fetchMenuItems } from "@/lib/cafe-service";
import type { MenuCategory, MenuItem } from "@/types/cafe";
import { useSmoothScroll } from "./SmoothScrollProvider";

function DietaryMark({ isVeg }: { isVeg: boolean }) {
  return (
    <span
      title={isVeg ? "Vegetarian" : "Contains Egg / Non-Vegetarian"}
      aria-label={isVeg ? "Vegetarian" : "Non-Vegetarian"}
      className={`inline-flex items-center justify-center w-3.5 h-3.5 border ${
        isVeg ? "border-olive" : "border-terracotta"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isVeg ? "bg-olive" : "bg-terracotta"
        }`}
      />
    </span>
  );
}

const smoothstep = (t: number) => t * t * (3 - 2 * t);
const mod = (n: number, m: number) => ((n % m) + m) % m;

const INK_CIRCLES = [
  { cx: 150, cy: 330, delay: 0 },
  { cx: 340, cy: 600, delay: 120 },
  { cx: 250, cy: 120, delay: 220 },
  { cx: 90, cy: 760, delay: 300 },
  { cx: 400, cy: 250, delay: 360 },
  { cx: 260, cy: 860, delay: 420 },
  { cx: 230, cy: 470, delay: 180 },
];

export function MenuSection() {
  const [items, setItems] = useState<MenuItem[]>(SAMPLE_MENU_ITEMS);
  const [activeCategory, setActiveCategory] = useState<"All" | MenuCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  const { reducedMotion } = useSmoothScroll();

  useEffect(() => {
    fetchMenuItems().then(setItems);
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (activeCategory !== "All" && item.category !== activeCategory) return false;
      if (vegOnly && !item.isVeg) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, activeCategory, vegOnly, searchQuery]);

  // Repeat filtered items to ensure a full 3-loop circular shelf (min 18 virtual slots)
  const shelfData = useMemo(() => {
    if (filteredItems.length === 0) return { base: [] as MenuItem[], total: 0 };
    const minLoop = Math.max(filteredItems.length, 8);
    const base: MenuItem[] = [];
    while (base.length < minLoop) {
      base.push(...filteredItems);
    }
    const trimmed = base.slice(0, Math.max(filteredItems.length, 10));
    return { base: trimmed, total: trimmed.length * 3 };
  }, [filteredItems]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [captionDir, setCaptionDir] = useState<1 | -1>(1);
  const [detailItem, setDetailItem] = useState<MenuItem | null>(null);

  const stageHostRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const tapeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const coverRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dotRef = useRef<HTMLDivElement>(null);
  const playRingRef = useRef<HTMLButtonElement>(null);

  // Detail sheet refs
  const detailRef = useRef<HTMLDivElement>(null);
  const detailTextRefs = useRef<(HTMLElement | null)[]>([]);
  const inkCircleRefs = useRef<(SVGCircleElement | null)[]>([]);

  // Physics state in refs for 60fps RAF loop without React re-renders
  const physRef = useRef({
    s: 0,
    T: 0,
    tiltX: 0,
    tiltY: 0,
    mx: 0,
    my: 0,
    dragging: false,
    dragMoved: false,
    dragStartX: 0,
    T0: 0,
    hoveredIdx: -1,
    lifts: new Float32Array(60),
    activeBaseIdx: 0,
    dotPos: 0,
    detailOpen: false,
  });

  // Reset shelf position cleanly when filter changes
  useEffect(() => {
    const loopLen = shelfData.base.length || 1;
    const start = loopLen + Math.min(2, loopLen - 1);
    physRef.current.s = start;
    physRef.current.T = start;
    physRef.current.activeBaseIdx = mod(start, loopLen);
    physRef.current.dotPos = mod(start, loopLen);
    const frame = requestAnimationFrame(() => {
      setActiveIdx(mod(start, loopLen));
    });
    return () => cancelAnimationFrame(frame);
  }, [shelfData.base.length, activeCategory, vegOnly, searchQuery]);

  const openDetail = useCallback(
    (item: MenuItem) => {
      if (!detailRef.current) return;
      const p = physRef.current;
      p.T = Math.round(p.T);
      p.s = p.T;
      p.detailOpen = true;
      setDetailItem(item);

      const activeVirtual = mod(Math.round(p.s), shelfData.total || 1);
      const coverEl = coverRefs.current[activeVirtual];
      const rect = coverEl?.getBoundingClientRect();

      const sheet = detailRef.current;
      sheet.style.display = "grid";

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const startInset = rect
        ? `inset(${Math.max(0, rect.top)}px ${Math.max(
            0,
            vw - rect.right
          )}px ${Math.max(0, vh - rect.bottom)}px ${Math.max(0, rect.left)}px round 3px)`
        : "inset(25% 35% 25% 35% round 3px)";

      const dur = reducedMotion ? 1 : 1050;
      sheet.animate([{ clipPath: startInset }, { clipPath: "inset(0px round 0px)" }], {
        duration: dur,
        easing: "cubic-bezier(0.76, 0, 0.18, 1)",
        fill: "both",
      });
    },
    [reducedMotion, shelfData.total]
  );

  // Animate detail text lines & SVG ink-bleed circles AFTER detailItem mounts
  useEffect(() => {
    if (!detailItem) return;

    detailTextRefs.current.forEach((el, i) => {
      if (!el) return;
      el.animate(
        [{ transform: "translateY(110%)" }, { transform: "translateY(0%)" }],
        {
          duration: reducedMotion ? 1 : 850,
          delay: reducedMotion ? 0 : 420 + i * 65,
          easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
          fill: "both",
        }
      );
    });

    if (reducedMotion) {
      inkCircleRefs.current.forEach((circle) => {
        if (circle) circle.setAttribute("r", "720");
      });
      return;
    }

    const startTime = performance.now();
    let rafId = 0;
    const baseDelay = 380;
    const dur = 1200;

    const tickInk = (now: number) => {
      const elapsed = now - startTime;
      let allDone = true;

      inkCircleRefs.current.forEach((circle, i) => {
        if (!circle) return;
        const delay = baseDelay + (INK_CIRCLES[i]?.delay || 0);
        const t = Math.max(0, Math.min(1, (elapsed - delay) / dur));
        if (t < 1) allDone = false;
        const eased = 1 - Math.pow(1 - t, 3);
        circle.setAttribute("r", (eased * 720).toFixed(1));
      });

      if (!allDone) {
        rafId = requestAnimationFrame(tickInk);
      }
    };

    rafId = requestAnimationFrame(tickInk);
    return () => cancelAnimationFrame(rafId);
  }, [detailItem, reducedMotion]);

  const closeDetail = useCallback(() => {
    const sheet = detailRef.current;
    if (!sheet) return;
    const p = physRef.current;
    const activeVirtual = mod(Math.round(p.s), shelfData.total || 1);
    const coverEl = coverRefs.current[activeVirtual];
    const rect = coverEl?.getBoundingClientRect();

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const endInset = rect
      ? `inset(${Math.max(0, rect.top)}px ${Math.max(
          0,
          vw - rect.right
        )}px ${Math.max(0, vh - rect.bottom)}px ${Math.max(0, rect.left)}px round 3px)`
      : "inset(25% 35% 25% 35% round 3px)";

    const anim = sheet.animate(
      [{ clipPath: "inset(0px round 0px)" }, { clipPath: endInset }],
      {
        duration: reducedMotion ? 1 : 780,
        easing: "cubic-bezier(0.76, 0, 0.18, 1)",
        fill: "both",
      }
    );

    anim.onfinish = () => {
      sheet.style.display = "none";
      sheet.getAnimations().forEach((a) => a.cancel());
      p.detailOpen = false;
      setDetailItem(null);
    };
  }, [reducedMotion, shelfData.total]);

  const stepShelf = useCallback((delta: number) => {
    const p = physRef.current;
    if (p.detailOpen) return;
    p.T = Math.round(p.T + delta);
  }, []);

  // Main 60fps RAF arc & spring loop
  useEffect(() => {
    const loopLen = shelfData.base.length;
    const total = shelfData.total;
    if (!loopLen || !total) return;

    let rafId = 0;
    let lastTime = performance.now();

    const computeLookup = (U: number) => {
      const steps = Math.ceil((3 * U) / 2) + 2;
      const XS = new Float32Array(steps);
      let acc = 0;
      for (let i = 0; i < steps; i++) {
        XS[i] = acc;
        const u = i * 2;
        acc += 2 / (1 + Math.pow(u / U, 1.6));
      }
      return XS;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const p = physRef.current;
      const host = stageHostRef.current;
      const probe = probeRef.current;
      if (!host || !probe) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const H = probe.clientHeight || 360;
      const ws = (H * 142) / 840;
      const d = (H * 474) / 900;
      const gap = H * 0.035;
      const vw = window.innerWidth;
      const U = vw < 768 ? H * 1.05 : H * 1.3;
      const P = 1400;
      const XS = computeLookup(U);

      const xsc = (u: number) => {
        const idx = Math.min(XS.length - 1, Math.floor(Math.abs(u) / 2));
        return Math.sign(u) * XS[idx];
      };
      const scl = (u: number) => 1 / (1 + Math.pow(Math.abs(u) / U, 1.6));
      const B = (r: number) =>
        Math.abs(r) < 1
          ? (r + Math.sin(Math.PI * r) / Math.PI) / 2
          : Math.sign(r) * 0.5;
      const F = (r: number) => r * (ws + gap) + (d - ws + 1.4 * gap) * B(r);

      // Spring integration
      if (reducedMotion) {
        p.s = p.T;
      } else {
        const k = p.dragging ? 18 : 5.2;
        p.s += (p.T - p.s) * (1 - Math.exp(-k * dt));
      }

      // Wrap whole loops to keep s near center copy
      if (p.s > total * 0.85 || p.s < -total * 0.25) {
        const shift = Math.round((p.s - loopLen) / loopLen) * loopLen;
        p.s -= shift;
        p.T -= shift;
      }

      // Active dish detection
      const nextBase = mod(Math.round(p.s), loopLen);
      if (nextBase !== p.activeBaseIdx) {
        setCaptionDir(p.T >= p.s ? 1 : -1);
        p.activeBaseIdx = nextBase;
        setActiveIdx(nextBase);
      }

      // Pointer tilt
      const hostRect = host.getBoundingClientRect();
      const cx = hostRect.left + hostRect.width / 2;
      const cy = hostRect.top + hostRect.height / 2;
      const onCover =
        !p.detailOpen &&
        Math.abs(p.T - p.s) < 0.3 &&
        Math.abs(p.mx - cx) < 0.55 * d &&
        Math.abs(p.my - cy) < 0.55 * H;

      const targetTiltY = onCover
        ? ((p.mx - cx) / (0.55 * d)) * 8
        : ((p.mx - cx) / Math.max(1, vw)) * 4;
      const targetTiltX = onCover ? -((p.my - cy) / (H / 2)) * 5 : 0;

      if (reducedMotion) {
        p.tiltX = targetTiltX;
        p.tiltY = targetTiltY;
      } else {
        const te = 1 - Math.exp(-7 * dt);
        p.tiltX += (targetTiltX - p.tiltX) * te;
        p.tiltY += (targetTiltY - p.tiltY) * te;
      }

      // Per-tape 3D placement
      const halfTotal = total / 2;
      for (let v = 0; v < total; v++) {
        const el = tapeRefs.current[v];
        if (!el) continue;

        let r = mod(v - p.s, total);
        if (r >= halfTotal) r -= total;

        const u = F(r);
        if (Math.abs(u) > U * 1.95) {
          el.style.display = "none";
          continue;
        }
        el.style.display = "block";

        const o = smoothstep(Math.max(0, 1 - Math.abs(r)));
        const sc = scl(u);
        const kPersp = 1 / sc;

        // Hover lift for non-active spines
        const targetLift = p.hoveredIdx === v && Math.abs(r) > 0.5 ? 1 : 0;
        if (reducedMotion) {
          p.lifts[v] = targetLift;
        } else {
          p.lifts[v] += (targetLift - p.lifts[v]) * (1 - Math.exp(-12 * dt));
        }

        const z = P * (1 - kPersp) + o * H * 0.1;
        const x = xsc(u) * kPersp;
        const y =
          (H * 0.5 * (1 - sc) * 0.42 + o * H * 0.012 - p.lifts[v] * H * 0.05) *
          kPersp;

        const rotY =
          Math.sign(u) * Math.min(1, Math.abs(u) / U) * 26 * (1 - o) -
          90 * o +
          p.tiltY * o;
        const rotX = p.tiltX * o;

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(
          2
        )}px, ${z.toFixed(2)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(
          2
        )}deg)`;
        el.style.zIndex = String(Math.round(3000 + z));

        const spShade = Math.min(0.62, o * 0.55 + (1 - sc) * 0.34);
        const cvShade = (1 - o) * 0.82;
        el.style.setProperty("--ws", `${ws}px`);
        el.style.setProperty("--d", `${d}px`);
        el.style.setProperty("--H", `${H}px`);
        el.style.setProperty("--sp-shade", spShade.toFixed(3));
        el.style.setProperty("--cv-shade", cvShade.toFixed(3));
      }

      // Play / Inspect ring scale
      if (playRingRef.current) {
        const ringScale = p.detailOpen
          ? 0
          : smoothstep(Math.max(0, 1 - Math.abs(p.T - p.s) * 3));
        playRingRef.current.style.transform = `scale(${ringScale.toFixed(3)})`;
      }

      // Timeline / index ruler dot
      if (dotRef.current && loopLen > 1) {
        const targetPos = mod(p.s, loopLen);
        if (Math.abs(targetPos - p.dotPos) > loopLen * 0.5 || reducedMotion) {
          p.dotPos = targetPos;
        } else {
          p.dotPos += (targetPos - p.dotPos) * (1 - Math.exp(-14 * dt));
        }
        const pct = (p.dotPos / (loopLen - 1)) * 100;
        dotRef.current.style.left = `${Math.max(0, Math.min(100, pct))}%`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, shelfData.base.length, shelfData.total]);

  // Keyboard & pointer listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
        return;
      if (e.key === "ArrowRight") stepShelf(1);
      if (e.key === "ArrowLeft") stepShelf(-1);
      if (e.key === "Escape" && physRef.current.detailOpen) closeDetail();
      if (e.key === "Enter" && !physRef.current.detailOpen && shelfData.base.length) {
        const item = shelfData.base[physRef.current.activeBaseIdx];
        if (item) openDetail(item);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeDetail, openDetail, shelfData.base, stepShelf]);

  const activeItem = shelfData.base[activeIdx] || filteredItems[0];
  const hasSampleItems = items.some((i) => i.isSampleData);

  return (
    <section
      id="menu"
      className="relative bg-ivory text-charcoal pt-10 pb-20 overflow-hidden select-none"
    >
      {/* Top Controls Bar: Header + Filters + Search */}
      <div className="mx-auto max-w-7xl px-6 lg:px-12 relative z-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-hairline">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-terracotta font-semibold">
              Kitchen &amp; Espresso Bar
            </p>
            <h1 className="mt-2 font-serif text-4xl sm:text-6xl font-normal tracking-tight text-espresso">
              The Bella Menu
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-espresso-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search coffee, pasta, pastry..."
                aria-label="Search menu items"
                className="w-full sm:w-64 rounded-full bg-ivory border border-hairline pl-10 pr-4 py-2.5 text-sm text-espresso placeholder:text-espresso-muted/70 focus:border-espresso focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setVegOnly(!vegOnly)}
              aria-pressed={vegOnly}
              className={`px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] border transition-colors ${
                vegOnly
                  ? "bg-olive text-ivory border-olive"
                  : "border-hairline text-espresso hover:border-espresso"
              }`}
            >
              Vegetarian Only
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Menu categories"
          className="mt-5 flex items-center gap-6 sm:gap-8 overflow-x-auto border-b border-hairline pb-3"
        >
          {(["All", ...MENU_CATEGORIES] as const).map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                className={`whitespace-nowrap pb-3 -mb-[13px] text-xs uppercase tracking-[0.2em] transition-colors border-b-2 ${
                  active
                    ? "border-terracotta text-espresso font-semibold"
                    : "border-transparent text-espresso-muted hover:text-espresso"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {hasSampleItems && (
          <p className="mt-4 text-[11px] text-espresso-muted">
            Sample Menu Archive — Drag, scroll, or use arrow keys to browse. Click the center dish to inspect details.
          </p>
        )}
      </div>

      {filteredItems.length === 0 ? (
        <div className="mx-auto max-w-7xl px-6 lg:px-12 py-24 text-center">
          <p className="font-serif text-3xl text-espresso">
            No dishes match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("All");
              setSearchQuery("");
              setVegOnly(false);
            }}
            className="mt-5 text-xs uppercase tracking-[0.2em] text-terracotta underline underline-offset-4"
          >
            Reset menu filters
          </button>
        </div>
      ) : (
        <>
          {/* Background Editorial Typography (subtle halftone wash) */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative mx-auto max-w-7xl"
          >
            <div className="hidden lg:block absolute left-6 top-8 font-serif text-[110px] leading-none tracking-tight text-espresso/[0.045] uppercase">
              Bella
            </div>
            <div className="hidden lg:block absolute right-6 top-16 font-serif text-[110px] leading-none tracking-tight text-espresso/[0.045] italic">
              Menu
            </div>
          </div>

          {/* Invisible Height Probe for Responsive 3D Arc */}
          <div
            ref={probeRef}
            aria-hidden="true"
            className="pointer-events-none fixed opacity-0 h-[min(64vw,38svh)] md:h-[min(45vh,30vw)]"
          />

          {/* Curved 3D Arc Shelf Stage */}
          <div
            ref={stageHostRef}
            onPointerMove={(e) => {
              const p = physRef.current;
              p.mx = e.clientX;
              p.my = e.clientY;
              if (!p.dragging) return;
              const dx = e.clientX - p.dragStartX;
              if (Math.abs(dx) > 5) p.dragMoved = true;
              if (p.dragMoved) {
                const H = probeRef.current?.clientHeight || 360;
                const stepW = (H * 142) / 840 + H * 0.035;
                p.T = p.T0 - dx / stepW;
              }
            }}
            onPointerDown={(e) => {
              const p = physRef.current;
              p.dragging = true;
              p.dragMoved = false;
              p.dragStartX = e.clientX;
              p.T0 = p.T;
            }}
            onPointerUp={() => {
              const p = physRef.current;
              if (p.dragging && p.dragMoved) {
                p.T = Math.round(p.T);
              }
              p.dragging = false;
            }}
            onPointerLeave={() => {
              const p = physRef.current;
              if (p.dragging && p.dragMoved) {
                p.T = Math.round(p.T);
              }
              p.dragging = false;
              p.hoveredIdx = -1;
            }}
            onWheel={(e) => {
              if (physRef.current.detailOpen) return;
              const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
              if (Math.abs(delta) < 2) return;
              e.preventDefault();
              const H = probeRef.current?.clientHeight || 360;
              const stepW = (H * 142) / 840 + H * 0.035;
              physRef.current.T += (delta / stepW) * 0.35;
              clearTimeout((window as unknown as { __bellaWheelTimer?: number }).__bellaWheelTimer);
              (window as unknown as { __bellaWheelTimer?: number }).__bellaWheelTimer =
                window.setTimeout(() => {
                  physRef.current.T = Math.round(physRef.current.T);
                }, 160);
            }}
            className="relative w-full h-[min(74vw,44svh)] md:h-[min(54vh,36vw)] mt-6 flex items-center justify-center touch-pan-y cursor-grab active:cursor-grabbing"
            style={{ perspective: "1400px", perspectiveOrigin: "50% 50%" }}
          >
            {/* Floor Shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-[min(92vw,960px)] h-20"
              style={{
                background:
                  "radial-gradient(50% 50% at 50% 45%, rgba(50,32,23,0.28), rgba(50,32,23,0.08) 55%, transparent 74%)",
              }}
            />

            {/* 3D Preserve Stage */}
            <div
              className="relative w-0 h-0"
              style={{ transformStyle: "preserve-3d" }}
            >
              {Array.from({ length: shelfData.total }).map((_, v) => {
                const item = shelfData.base[v % shelfData.base.length];
                return (
                  <div
                    key={`${item.id}-${v}`}
                    ref={(el) => {
                      tapeRefs.current[v] = el;
                    }}
                    onPointerEnter={() => {
                      physRef.current.hoveredIdx = v;
                    }}
                    onPointerLeave={() => {
                      if (physRef.current.hoveredIdx === v) {
                        physRef.current.hoveredIdx = -1;
                      }
                    }}
                    onClick={() => {
                      if (physRef.current.dragMoved) return;
                      const total = shelfData.total;
                      let r = mod(v - physRef.current.s, total);
                      if (r >= total / 2) r -= total;
                      if (Math.abs(r) < 0.45) {
                        openDetail(item);
                      } else {
                        physRef.current.T = Math.round(physRef.current.T + r);
                      }
                    }}
                    className="group absolute top-0 left-0 w-0 h-0 cursor-pointer"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    {/* Spine Face */}
                    <div
                      className="absolute left-1/2 overflow-hidden border border-espresso/25 group-hover:border-gold bg-ivory-deep flex flex-col items-center justify-between py-3 px-1.5 transition-colors duration-300"
                      style={{
                        width: "var(--ws, 60px)",
                        height: "var(--H, 340px)",
                        top: "calc(var(--H, 340px) / -2)",
                        marginLeft: "calc(var(--ws, 60px) / -2)",
                        backfaceVisibility: "hidden",
                        borderRadius: "10px",
                        transform: "translateZ(calc(var(--d, 190px) / 2))",
                      }}
                    >
                      <span className="text-[8px] uppercase tracking-[0.2em] text-terracotta font-semibold">
                        {item.isVeg ? "VEG" : "EGG"}
                      </span>
                      <span
                        className="font-serif text-xs sm:text-sm tracking-[0.14em] uppercase text-espresso truncate max-h-[65%]"
                        style={{ writingMode: "vertical-rl" }}
                      >
                        {item.name}
                      </span>
                      <span className="text-[9px] font-semibold text-espresso-muted">
                        &#8377;{item.priceInr}
                      </span>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-charcoal"
                        style={{ opacity: "var(--sp-shade, 0)" }}
                      />
                    </div>

                    {/* Front Cover Face (90deg rotated) */}
                    <div
                      ref={(el) => {
                        coverRefs.current[v] = el;
                      }}
                      className="absolute left-1/2 overflow-hidden border border-espresso/20 group-hover:border-gold/70 bg-espresso transition-colors duration-300"
                      style={{
                        width: "var(--d, 190px)",
                        height: "var(--H, 340px)",
                        top: "calc(var(--H, 340px) / -2)",
                        marginLeft: "calc(var(--ws, 60px) / -2)",
                        backfaceVisibility: "hidden",
                        borderRadius: "14px",
                        transform:
                          "rotateY(90deg) translateZ(calc(var(--ws, 60px) / 2))",
                        boxShadow: "0 34px 60px -30px rgba(23, 22, 19, 0.55)",
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        loading={Math.abs(v - shelfData.base.length) <= 2 ? "eager" : "lazy"}
                        decoding="async"
                        draggable={false}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute top-3 right-3 opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 rounded-full bg-ivory/95 text-espresso px-3 py-1 text-[9px] uppercase tracking-[0.2em] font-semibold shadow">
                        Open Dish
                      </div>
                      <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-charcoal/85 via-charcoal/40 to-transparent text-ivory transition-all duration-300 group-hover:pb-4">
                        <p className="text-[9px] uppercase tracking-[0.22em] text-gold">
                          {item.category}
                        </p>
                        <p className="font-serif text-base leading-tight mt-0.5 line-clamp-1">
                          {item.name}
                        </p>
                      </div>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-charcoal"
                        style={{ opacity: "var(--cv-shade, 0)" }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Inspect Ring Button */}
            {activeItem && (
              <button
                ref={playRingRef}
                type="button"
                onClick={() => openDetail(activeItem)}
                aria-label={`Inspect ${activeItem.name}`}
                className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 px-5 py-2 rounded-full border border-espresso bg-ivory/95 text-espresso flex items-center justify-center shadow-md hover:bg-espresso hover:text-ivory hover:scale-105 active:scale-95 transition-all duration-300"
              >
                <span className="text-[10px] uppercase tracking-[0.2em] font-semibold">
                  View Dish
                </span>
              </button>
            )}
          </div>

          {/* Caption Swap + Arrows */}
          {activeItem && (
            <div className="relative mx-auto max-w-3xl px-6 mt-4 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => stepShelf(-1)}
                aria-label="Previous menu item"
                className="w-11 h-11 rounded-full border border-hairline flex items-center justify-center text-espresso hover:border-espresso hover:bg-ivory-deep transition-colors shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div className="flex-1 text-center space-y-2 overflow-hidden">
                <div className="overflow-hidden">
                  <h2
                    key={`title-${activeItem.id}`}
                    className="font-serif text-3xl sm:text-5xl font-normal text-espresso tracking-tight"
                    style={
                      reducedMotion
                        ? undefined
                        : {
                            animation: `captionSlide-${
                              captionDir > 0 ? "up" : "down"
                            } 600ms cubic-bezier(0.2, 0.8, 0.2, 1) both`,
                          }
                    }
                  >
                    {activeItem.name}
                  </h2>
                </div>

                <div className="flex items-center justify-center gap-3 text-[11px] uppercase tracking-[0.22em] text-espresso-muted">
                  <DietaryMark isVeg={activeItem.isVeg} />
                  <span>{activeItem.category}</span>
                  <span>&middot;</span>
                  <span className="text-espresso font-semibold">
                    &#8377;{activeItem.priceInr}
                  </span>
                </div>

                <div className="mx-auto w-5 h-px bg-terracotta" />

                <p className="text-xs sm:text-sm text-espresso-muted max-w-md mx-auto line-clamp-2">
                  {activeItem.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => stepShelf(1)}
                aria-label="Next menu item"
                className="w-11 h-11 rounded-full border border-hairline flex items-center justify-center text-espresso hover:border-espresso hover:bg-ivory-deep transition-colors shrink-0"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Bottom Index Ruler */}
          {shelfData.base.length > 1 && (
            <div className="mx-auto max-w-5xl px-6 mt-10">
              <div
                role="slider"
                tabIndex={0}
                aria-label="Menu archive scrubber"
                aria-valuemin={1}
                aria-valuemax={shelfData.base.length}
                aria-valuenow={activeIdx + 1}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const pct = Math.max(
                    0,
                    Math.min(1, (e.clientX - rect.left) / rect.width)
                  );
                  const targetBase = Math.round(pct * (shelfData.base.length - 1));
                  const loopLen = shelfData.base.length;
                  const currBase = mod(Math.round(physRef.current.T), loopLen);
                  let diff = targetBase - currBase;
                  if (diff > loopLen / 2) diff -= loopLen;
                  if (diff < -loopLen / 2) diff += loopLen;
                  physRef.current.T = Math.round(physRef.current.T + diff);
                }}
                className="relative h-10 cursor-pointer flex items-center"
              >
                <div className="w-full h-px bg-espresso/30 relative">
                  {shelfData.base.map((item, idx) => {
                    const leftPct = (idx / (shelfData.base.length - 1)) * 100;
                    const isMajor = idx % 3 === 0;
                    return (
                      <span
                        key={`tick-${item.id}-${idx}`}
                        className={`absolute top-0 -translate-x-1/2 w-px bg-espresso ${
                          isMajor ? "h-3 opacity-65" : "h-1.5 opacity-30"
                        }`}
                        style={{ left: `${leftPct}%` }}
                      />
                    );
                  })}
                  <div
                    ref={dotRef}
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-olive border border-ivory shadow"
                  />
                </div>
              </div>
              <div className="flex justify-between text-[10px] uppercase tracking-[0.2em] text-espresso-muted">
                <span>01 / {shelfData.base[0]?.category}</span>
                <span>
                  {String(activeIdx + 1).padStart(2, "0")} /{" "}
                  {String(shelfData.base.length).padStart(2, "0")}
                </span>
              </div>
            </div>
          )}
        </>
      )}

      {/* Full-Screen Ink-Bleed Detail Sheet */}
      <div
        ref={detailRef}
        role="dialog"
        aria-modal="true"
        aria-label={detailItem ? detailItem.name : "Dish details"}
        style={{ display: "none" }}
        className="fixed inset-0 z-[80] bg-ivory-deep text-charcoal grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 px-6 sm:px-14 py-20 overflow-y-auto items-center"
      >
        <button
          type="button"
          onClick={closeDetail}
          className="fixed top-6 left-6 sm:left-12 z-20 inline-flex items-center gap-2 rounded-full border border-espresso px-5 py-2 text-[11px] uppercase tracking-[0.2em] font-semibold text-espresso bg-ivory hover:bg-espresso hover:text-ivory transition-colors"
        >
          <X className="w-3.5 h-3.5" />
          Close
        </button>

        <div className="fixed top-7 right-6 sm:right-12 z-20 hidden sm:block text-[11px] uppercase tracking-[0.24em] text-espresso font-semibold">
          BELLA CAFE &mdash; MENU ARCHIVE
        </div>

        {detailItem && (
          <>
            <div className="md:col-span-6 md:pl-8 space-y-5 max-w-xl order-2 md:order-1">
              <div className="overflow-hidden">
                <p
                  ref={(el) => {
                    detailTextRefs.current[0] = el;
                  }}
                  className="text-[11px] uppercase tracking-[0.26em] text-olive font-semibold flex items-center gap-2.5"
                >
                  <DietaryMark isVeg={detailItem.isVeg} />
                  {detailItem.category}
                </p>
              </div>

              <div className="overflow-hidden">
                <h2
                  ref={(el) => {
                    detailTextRefs.current[1] = el;
                  }}
                  className="font-serif text-4xl sm:text-6xl leading-[1.02] text-espresso tracking-tight"
                >
                  {detailItem.name}
                </h2>
              </div>

              <div className="overflow-hidden">
                <p
                  ref={(el) => {
                    detailTextRefs.current[2] = el;
                  }}
                  className="text-sm uppercase tracking-[0.2em] text-espresso-muted"
                >
                  &#8377;{detailItem.priceInr} &middot;{" "}
                  {detailItem.isAvailable ? "Available Daily" : "Currently Unavailable"}
                </p>
              </div>

              <div className="overflow-hidden">
                <p
                  ref={(el) => {
                    detailTextRefs.current[3] = el;
                  }}
                  className="text-base sm:text-lg leading-relaxed text-charcoal/85 max-w-[42ch]"
                >
                  {detailItem.description}
                </p>
              </div>

              <div className="overflow-hidden">
                <p
                  ref={(el) => {
                    detailTextRefs.current[4] = el;
                  }}
                  className="font-serif italic text-base text-espresso-muted"
                >
                  Prepared fresh to order at Bella Cafe, Gomti Nagar, Lucknow.
                </p>
              </div>

              <div className="overflow-hidden pt-3">
                <div
                  ref={(el) => {
                    detailTextRefs.current[5] = el;
                  }}
                >
                  <Link
                    href="/visit#reserve"
                    onClick={closeDetail}
                    className="inline-flex items-center rounded-full border border-espresso bg-espresso text-ivory px-7 py-3.5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-terracotta hover:border-terracotta transition-colors"
                  >
                    Reserve a Table for This Dish
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Column: SVG Ink-Bleed Poster */}
            <div className="md:col-span-6 flex items-center justify-center order-1 md:order-2">
              <svg
                viewBox="0 0 474 900"
                className="h-[44svh] md:h-[74vh] w-auto max-w-full drop-shadow-2xl"
              >
                <defs>
                  <filter id="bella-ink-bleed">
                    <feTurbulence
                      type="fractalNoise"
                      baseFrequency="0.011"
                      numOctaves={3}
                      seed={7}
                      result="noise"
                    />
                    <feDisplacementMap
                      in="SourceGraphic"
                      in2="noise"
                      scale={120}
                      xChannelSelector="R"
                      yChannelSelector="G"
                    />
                  </filter>
                  <mask id="bella-ink-mask">
                    <g filter="url(#bella-ink-bleed)">
                      {INK_CIRCLES.map((c, idx) => (
                        <circle
                          key={`ink-${idx}`}
                          ref={(el) => {
                            inkCircleRefs.current[idx] = el;
                          }}
                          cx={c.cx}
                          cy={c.cy}
                          r={0}
                          fill="#ffffff"
                        />
                      ))}
                    </g>
                  </mask>
                </defs>
                <image
                  href={detailItem.imageUrl}
                  x="0"
                  y="0"
                  width="474"
                  height="900"
                  preserveAspectRatio="xMidYMid slice"
                  mask="url(#bella-ink-mask)"
                />
              </svg>
            </div>
          </>
        )}
      </div>

      <style jsx>{`
        @keyframes captionSlide-up {
          from {
            transform: translateY(105%);
          }
          to {
            transform: translateY(0%);
          }
        }
        @keyframes captionSlide-down {
          from {
            transform: translateY(-105%);
          }
          to {
            transform: translateY(0%);
          }
        }
      `}</style>
    </section>
  );
}
