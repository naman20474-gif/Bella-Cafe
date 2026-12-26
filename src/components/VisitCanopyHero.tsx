"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { ArrowDown } from "lucide-react";
import { CAFE_CONFIG } from "@/config/cafe";
import { useSmoothScroll } from "./SmoothScrollProvider";

const PETAL_PALETTES = [
  ["#D9C530", "#F8EE9A"],
  ["#8F4F38", "#E6B89C"],
  ["#69734B", "#C5D1A5"],
  ["#B8893E", "#F5EFE4"],
];

const BLUR_LEVELS = [0, 1.5, 4, 8];

function makePointSprite(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.28, "rgba(255,244,214,0.85)");
  g.addColorStop(0.65, "rgba(255,232,185,0.22)");
  g.addColorStop(1, "rgba(255,232,185,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function VisitCanopyHero() {
  const containerRef = useRef<HTMLElement>(null);
  const webglHostRef = useRef<HTMLDivElement>(null);
  const petalsCanvasRef = useRef<HTMLCanvasElement>(null);
  const hoverStateRef = useRef({ hovering: false });
  const { scrollTo, reducedMotion } = useSmoothScroll();

  // 1. WebGL Arched Point-Cloud Canopy
  useEffect(() => {
    const host = webglHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x13110f);

    const camera = new THREE.PerspectiveCamera(
      32,
      host.clientWidth / host.clientHeight,
      0.5,
      80
    );
    camera.position.set(0, 0, 18);

    const count = window.innerWidth < 768 ? 1600 : 3200;
    const positions = new Float32Array(count * 3);
    const dispersals = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);

    const palette = [
      new THREE.Color("#D9C530"), // Bella Yellow
      new THREE.Color("#F5EFE4"), // Cream
      new THREE.Color("#69734B"), // Olive
      new THREE.Color("#C9865B"), // Warm Terracotta
      new THREE.Color("#FFE09C"), // Warm Candle Glow
    ];

    for (let i = 0; i < count; i++) {
      // Arch distribution: top canopy + left/right hanging racemes, open center
      const archAngle = (Math.random() - 0.5) * Math.PI * 1.18;
      const radial = 4.6 + Math.random() * 6.8;
      const hangDrop = Math.pow(Math.random(), 1.4) * 3.8;

      const x = Math.sin(archAngle) * radial * 1.45;
      const y = Math.cos(archAngle) * radial * 0.85 - hangDrop + 1.2;
      const z = (Math.random() - 0.5) * 18;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Dispersal targets when arrow button is hovered
      const dAngle = Math.random() * Math.PI * 2;
      const dDist = 14 + Math.random() * 26;
      dispersals[i * 3] = x + Math.cos(dAngle) * dDist;
      dispersals[i * 3 + 1] = y + Math.sin(dAngle) * dDist * 0.7;
      dispersals[i * 3 + 2] = z + (Math.random() - 0.5) * 20;

      const col = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;

      seeds[i] = Math.random() * 10;
      sizes[i] = 16 + Math.random() * 34;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aDispersal", new THREE.BufferAttribute(dispersals, 3));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

    const spriteTex = makePointSprite();

    const uniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uMouse: { value: new THREE.Vector2(99, 99) },
      uDispersal: { value: 0 },
      uScrollZ: { value: 0 },
      uSprite: { value: spriteTex },
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec3 aDispersal;
        attribute vec3 aColor;
        attribute float aSeed;
        attribute float aSize;

        uniform float uTime;
        uniform float uPixelRatio;
        uniform vec2 uMouse;
        uniform float uDispersal;
        uniform float uScrollZ;

        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          float p = uDispersal * uDispersal * (3.0 - 2.0 * uDispersal);
          vec3 pos = mix(position, aDispersal, p);

          // Gentle hanging sway & forward loop
          pos.x += sin(uTime * 0.7 + aSeed) * 0.18;
          pos.y += cos(uTime * 0.55 + aSeed * 1.3) * 0.12;
          pos.z = mod(pos.z + uScrollZ + 9.0, 18.0) - 9.0;

          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          vec4 proj = projectionMatrix * mvPos;
          vec2 ndc = proj.xy / max(0.001, proj.w);

          // Cursor repulsion & glow
          float dist = distance(ndc, uMouse);
          float push = smoothstep(0.38, 0.0, dist);
          vec2 pushDir = normalize(ndc - uMouse + vec2(0.0001));
          pos.xy += pushDir * push * 0.95;

          mvPos = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPos;

          float depthFade = smoothstep(-28.0, -4.0, mvPos.z);
          float sizeScale = mix(1.0, 0.58, p);
          gl_PointSize = aSize * sizeScale * uPixelRatio * (12.0 / max(2.0, -mvPos.z));

          vColor = aColor * (1.0 + push * 1.45);
          vAlpha = (0.45 + 0.45 * depthFade) * mix(1.0, 0.85, p);
        }
      `,
      fragmentShader: `
        uniform sampler2D uSprite;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vec4 tex = texture2D(uSprite, gl_PointCoord);
          if (tex.a < 0.02) discard;
          gl_FragColor = vec4(vColor * tex.rgb, tex.a * vAlpha);
        }
      `,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let mouseX = 99;
    let mouseY = 99;
    let smoothMX = 99;
    let smoothMY = 99;
    let dispersal = 0;
    let scrollZ = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    const onPointerLeave = () => {
      mouseX = 99;
      mouseY = 99;
    };

    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    let last = performance.now();
    const startTime = last;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const targetDisp = hoverStateRef.current.hovering && !reducedMotion ? 1 : 0;
      const rate = targetDisp > dispersal ? 2.5 : 3.0;
      dispersal += (targetDisp - dispersal) * Math.min(1, dt * rate);

      uniforms.uDispersal.value = dispersal;
      camera.fov = 32 * (1 + dispersal * 0.45);
      camera.updateProjectionMatrix();

      if (!reducedMotion) {
        uniforms.uTime.value = (now - startTime) / 1000;
        const driftSpeed = (1 - dispersal) * 0.65;
        scrollZ += dt * driftSpeed + window.scrollY * 0.0004;
        uniforms.uScrollZ.value = scrollZ;

        camera.rotation.x = Math.sin(uniforms.uTime.value * 0.35) * 0.03;
      }

      smoothMX += (mouseX - smoothMX) * Math.min(1, dt * 6);
      smoothMY += (mouseY - smoothMY) * Math.min(1, dt * 6);
      uniforms.uMouse.value.set(smoothMX, smoothMY);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    const onResize = () => {
      if (!host) return;
      camera.aspect = host.clientWidth / host.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      geometry.dispose();
      material.dispose();
      spriteTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  // 2. Falling 2D Petals Overlay
  useEffect(() => {
    const canvas = petalsCanvasRef.current;
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;

    const resize = () => {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Pre-render petal sprites per palette & blur
    const sprites: HTMLCanvasElement[][] = PETAL_PALETTES.map(([deep, light]) =>
      BLUR_LEVELS.map((blur) => {
        const off = document.createElement("canvas");
        off.width = 104;
        off.height = 104;
        const octx = off.getContext("2d")!;
        octx.translate(52, 52);
        if (blur > 0) octx.filter = `blur(${blur}px)`;
        const grad = octx.createLinearGradient(0, -28, 0, 28);
        grad.addColorStop(0, light);
        grad.addColorStop(1, deep);
        octx.fillStyle = grad;
        octx.beginPath();
        octx.moveTo(0, 26);
        octx.bezierCurveTo(-20, 10, -18, -18, -3, -26);
        octx.lineTo(0, -21);
        octx.lineTo(3, -26);
        octx.bezierCurveTo(18, -18, 20, 10, 0, 26);
        octx.closePath();
        octx.fill();
        return off;
      })
    );

    const count = Math.max(24, Math.min(64, Math.floor((W * H) / 22000)));
    const petals = Array.from({ length: count }).map(() => {
      const z = Math.random();
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        z,
        size: 10 + z * z * 34,
        speed: 18 + z * 42 + Math.random() * 10,
        swayAmp: 14 + Math.random() * 26,
        swayFreq: 0.5 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 1.4,
        flip: Math.random() * Math.PI * 2,
        flipSpeed: 1.2 + Math.random() * 2.2,
        paletteIdx: Math.floor(Math.random() * PETAL_PALETTES.length),
        blurIdx: z > 0.88 ? 3 : z > 0.72 ? 2 : z < 0.12 ? 1 : 0,
      };
    });

    let mx = 0.5;
    let my = 0.5;
    let smoothMX = 0.5;
    let smoothMY = 0.5;
    let gust = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mx = (e.clientX - rect.left) / Math.max(1, rect.width);
      my = (e.clientY - rect.top) / Math.max(1, rect.height);
    };
    window.addEventListener("pointermove", onPointerMove);

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const targetGust = hoverStateRef.current.hovering ? 1 : 0;
      gust += (targetGust - gust) * Math.min(1, dt * 2.5);
      smoothMX += (mx - smoothMX) * Math.min(1, dt * 3);
      smoothMY += (my - smoothMY) * Math.min(1, dt * 3);

      ctx.clearRect(0, 0, W, H);

      petals.forEach((p) => {
        p.phase += p.swayFreq * dt;
        p.rot += p.spin * dt;
        p.flip += p.flipSpeed * dt;

        const gustDir = p.x < W / 2 ? -1 : 1;
        p.x += gust * gustDir * (120 + p.z * 140) * dt;
        p.y += p.speed * (1 + gust * 0.6) * dt;

        if (p.y > H + 60 || p.x < -80 || p.x > W + 80) {
          p.y = -60 - Math.random() * 160;
          p.x = Math.random() * W;
        }

        const px =
          p.x +
          Math.sin(p.phase) * p.swayAmp -
          (smoothMX - 0.5) * 60 * (0.2 + p.z);
        const py = p.y - (smoothMY - 0.5) * 34 * (0.2 + p.z);

        const flipScale = 0.25 + 0.75 * Math.abs(Math.cos(p.flip));
        ctx.save();
        ctx.globalAlpha =
          (0.55 + p.z * 0.4) * (0.55 + 0.45 * Math.abs(Math.cos(p.flip)));
        ctx.translate(px, py);
        ctx.rotate(p.rot);
        ctx.scale(flipScale, 1);
        const sprite = sprites[p.paletteIdx][p.blurIdx];
        ctx.drawImage(sprite, -p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [reducedMotion]);

  return (
    <section
      ref={containerRef}
      aria-label="Bella Cafe Evening Canopy"
      className="relative w-full min-h-[78svh] bg-charcoal text-ivory overflow-hidden flex items-center justify-center"
    >
      {/* WebGL Arched Canopy */}
      <div
        ref={webglHostRef}
        aria-hidden="true"
        className="absolute inset-0 z-0"
      />

      {/* Falling Petals 2D Canvas */}
      <canvas
        ref={petalsCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-[1]"
      />

      {/* Subtle Radial Center Readability Scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(19,17,15,0.68) 0%, rgba(19,17,15,0.22) 52%, transparent 80%)",
        }}
      />

      {/* Centered Editorial Overlay */}
      <div className="relative z-[2] mx-auto max-w-4xl px-6 text-center py-24">
        <p className="text-[11px] uppercase tracking-[0.3em] text-gold font-medium">
          {CAFE_CONFIG.brand.neighborhood}, {CAFE_CONFIG.brand.city}
        </p>

        <h1 className="mt-4 font-serif text-5xl sm:text-7xl lg:text-[86px] leading-[0.95] font-normal tracking-tight text-ivory">
          Hung with{" "}
          <span className="italic font-light text-gold">warm light.</span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-ivory/80 font-light max-w-xl mx-auto leading-relaxed">
          {CAFE_CONFIG.location.addressLine1} &middot; Open daily from 9:00 AM for
          unhurried mornings and long Lucknow evenings.
        </p>

        <div className="mt-10 flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={() => scrollTo("#reserve")}
            onPointerEnter={() => {
              hoverStateRef.current.hovering = true;
            }}
            onPointerLeave={() => {
              hoverStateRef.current.hovering = false;
            }}
            aria-label="Reserve a table"
            className="w-14 h-14 rounded-full border border-ivory/75 text-ivory flex items-center justify-center hover:bg-ivory hover:text-charcoal hover:scale-105 transition-all duration-300"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <span className="text-[10px] uppercase tracking-[0.26em] text-ivory/60">
            Hover to scatter &middot; Click to reserve
          </span>
        </div>
      </div>
    </section>
  );
}
