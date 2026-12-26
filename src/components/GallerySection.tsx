"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as THREE from "three";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { SAMPLE_GALLERY_IMAGES } from "@/data/gallery";
import { fetchGalleryImages } from "@/lib/cafe-service";
import type { GalleryImage } from "@/types/cafe";
import { useSmoothScroll } from "./SmoothScrollProvider";

const R = 18;
const RIN = 12.2;
const H = 6.2;
const PW = 1.36;
const PH = (1.36 * 763) / 567;
const PY = 1.95;
const OUTER_COUNT = 32;
const INNER_COUNT = 24;
const STEP = (Math.PI * 2) / OUTER_COUNT;

interface PrintSlot {
  mesh: THREE.Mesh;
  angle: number;
  isOuter: boolean;
  item: GalleryImage;
  idx: number;
}

function makeVerticalGradient(stops: [number, string][]): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  stops.forEach(([pos, col]) => g.addColorStop(pos, col));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(256, 256, (256 * RIN) / R, 256, 256, 256);
  g.addColorStop(0, "#141210");
  g.addColorStop(0.55, "#231B16");
  g.addColorStop(1, "#171613");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeHaloTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.save();
  ctx.translate(128, 186);
  ctx.scale(1, 1.3);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 128);
  g.addColorStop(0, "rgba(255, 206, 132, 0.92)");
  g.addColorStop(0.32, "rgba(217, 197, 48, 0.42)");
  g.addColorStop(0.66, "rgba(255, 196, 120, 0.14)");
  g.addColorStop(1, "rgba(255, 196, 120, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(-128, -200, 256, 400);
  ctx.restore();

  // Vertical mask: pours down from above frame only
  ctx.globalCompositeOperation = "destination-in";
  const mask = ctx.createLinearGradient(0, 0, 0, 512);
  mask.addColorStop(0, "rgba(0,0,0,1)");
  mask.addColorStop(0.4, "rgba(0,0,0,1)");
  mask.addColorStop(0.7, "rgba(0,0,0,0.16)");
  mask.addColorStop(0.92, "rgba(0,0,0,0)");
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, 256, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 16, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,0.55)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function makeLabelTexture(item: GalleryImage): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 260;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 640, 260);
  ctx.fillStyle = "#F5EFE4";
  ctx.font = "500 44px Georgia, serif";
  ctx.fillText(item.category, 24, 78);
  ctx.font = "italic 400 46px Georgia, serif";
  ctx.fillText(item.title, 24, 146);
  ctx.fillStyle = "rgba(245, 239, 228, 0.68)";
  ctx.font = "400 26px monospace";
  ctx.fillText("BELLA CAFE · GOMTI NAGAR", 24, 208);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function GallerySection() {
  const [images, setImages] = useState<GalleryImage[]>(SAMPLE_GALLERY_IMAGES);
  const [viewMode, setViewMode] = useState<"hall" | "list">("hall");
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [hoverPill, setHoverPill] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });
  const [hallVisible, setHallVisible] = useState(false);

  const { reducedMotion } = useSmoothScroll();

  const hallHostRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<{
    step: (dir: number) => void;
    stepBack: () => void;
  } | null>(null);

  useEffect(() => {
    fetchGalleryImages().then(setImages);
  }, []);

  // Defer WebGL Hall & 8 texture downloads until user scrolls near #gallery
  useEffect(() => {
    if (viewMode !== "hall") return;
    const host = hallHostRef.current;
    if (!host) return;
    if (typeof IntersectionObserver === "undefined") {
      const f = requestAnimationFrame(() => setHallVisible(true));
      return () => cancelAnimationFrame(f);
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHallVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: "350px" }
    );
    obs.observe(host);
    return () => obs.disconnect();
  }, [viewMode]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (selectedIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedIdx(null);
      if (e.key === "ArrowRight")
        setSelectedIdx((prev) => (prev === null ? null : (prev + 1) % images.length));
      if (e.key === "ArrowLeft")
        setSelectedIdx((prev) =>
          prev === null ? null : (prev - 1 + images.length) % images.length
        );
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIdx, images.length]);

  const openLightbox = useCallback((idx: number) => {
    setSelectedIdx(idx);
  }, []);

  // 3D WebGL Haunted-Hall / Bella Gallery Passage
  useEffect(() => {
    if (viewMode !== "hall" || !hallVisible) return;
    const host = hallHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1b1714);
    scene.fog = new THREE.Fog(0x1b1714, 10, 46);

    const camera = new THREE.PerspectiveCamera(
      host.clientWidth >= host.clientHeight ? 56 : 70,
      host.clientWidth / host.clientHeight,
      0.05,
      100
    );

    const disposables: { dispose: () => void }[] = [];

    // Corridor surfaces
    const outerTex = makeVerticalGradient([
      [0, "#171411"],
      [0.2, "#28201B"],
      [0.6, "#28201B"],
      [0.86, "#211A16"],
      [1, "#14110F"],
    ]);
    const innerTex = makeVerticalGradient([
      [0, "#191512"],
      [0.3, "#2C231D"],
      [0.8, "#261E19"],
      [1, "#161310"],
    ]);
    const floorTex = makeFloorTexture();
    const haloTex = makeHaloTexture();
    const shadowTex = makeShadowTexture();
    disposables.push(outerTex, innerTex, floorTex, haloTex, shadowTex);

    const outerWallGeo = new THREE.CylinderGeometry(R, R, H, 72, 1, true);
    const outerWallMat = new THREE.MeshBasicMaterial({
      map: outerTex,
      side: THREE.BackSide,
    });
    const outerWall = new THREE.Mesh(outerWallGeo, outerWallMat);
    outerWall.position.y = H / 2;
    scene.add(outerWall);

    const innerWallGeo = new THREE.CylinderGeometry(RIN, RIN, H, 64, 1, true);
    const innerWallMat = new THREE.MeshBasicMaterial({
      map: innerTex,
      side: THREE.FrontSide,
    });
    const innerWall = new THREE.Mesh(innerWallGeo, innerWallMat);
    innerWall.position.y = H / 2;
    scene.add(innerWall);

    const floorGeo = new THREE.CircleGeometry(R, 72);
    const floorMat = new THREE.MeshBasicMaterial({ map: floorTex });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const ceilGeo = new THREE.CircleGeometry(R, 72);
    const ceilMat = new THREE.MeshBasicMaterial({
      color: 0x1a1512,
      side: THREE.BackSide,
    });
    const ceil = new THREE.Mesh(ceilGeo, ceilMat);
    ceil.rotation.x = -Math.PI / 2;
    ceil.position.y = H;
    scene.add(ceil);

    disposables.push(
      outerWallGeo,
      outerWallMat,
      innerWallGeo,
      innerWallMat,
      floorGeo,
      floorMat,
      ceilGeo,
      ceilMat
    );

    // Load gallery textures
    const loader = new THREE.TextureLoader();
    const loadedTextures = images.map((img) => {
      const tex = loader.load(img.imageUrl);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      disposables.push(tex);
      return tex;
    });

    // Shared frame/halo/shadow geometries
    const frameGeo = new THREE.BoxGeometry(PW + 0.07, PH + 0.07, 0.06);
    const frameMat = new THREE.MeshBasicMaterial({ color: 0xb8893e });
    const printGeo = new THREE.PlaneGeometry(PW, PH);
    const shadowGeo = new THREE.PlaneGeometry(PW * 1.25, PH * 1.18);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const labelGeo = new THREE.PlaneGeometry(0.92, (0.92 * 260) / 640);
    disposables.push(frameGeo, frameMat, printGeo, shadowGeo, shadowMat, labelGeo);

    // Curved halo geometry factory
    const makeCurvedHalo = (rr: number, sign: 1 | -1) => {
      const geo = new THREE.PlaneGeometry(PW * 1.75, PH * 1.6, 32, 1);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const dz = sign * (rr - Math.sqrt(Math.max(0.01, rr * rr - x * x)));
        pos.setZ(i, dz);
      }
      pos.needsUpdate = true;
      disposables.push(geo);
      return geo;
    };

    const outerHaloGeo = makeCurvedHalo(17.98, 1);
    const innerHaloGeo = makeCurvedHalo(12.22, -1);
    const haloMat = new THREE.MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      depthWrite: false,
    });
    disposables.push(haloMat);

    const labelTextures = images.map((item) => {
      const t = makeLabelTexture(item);
      disposables.push(t);
      return t;
    });

    const slots: PrintSlot[] = [];

    const addSlot = (
      angle: number,
      radius: number,
      isOuter: boolean,
      imgIdx: number
    ) => {
      const item = images[imgIdx];
      const group = new THREE.Group();
      group.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
      if (isOuter) {
        group.lookAt(0, 0, 0);
      } else {
        group.lookAt(Math.cos(angle) * radius * 2, 0, Math.sin(angle) * radius * 2);
      }

      const halo = new THREE.Mesh(isOuter ? outerHaloGeo : innerHaloGeo, haloMat);
      halo.position.set(0, PY + 0.276 * PH, 0.005);
      group.add(halo);

      const shadow = new THREE.Mesh(shadowGeo, shadowMat);
      shadow.position.set(0.05, PY - 0.06, 0.01);
      group.add(shadow);

      const frame = new THREE.Mesh(frameGeo, frameMat);
      frame.position.set(0, PY, 0.045);
      group.add(frame);

      const printMat = new THREE.MeshBasicMaterial({
        map: loadedTextures[imgIdx],
      });
      disposables.push(printMat);
      const printMesh = new THREE.Mesh(printGeo, printMat);
      printMesh.position.set(0, PY, 0.077);
      group.add(printMesh);

      const labelMat = new THREE.MeshBasicMaterial({
        map: labelTextures[imgIdx],
        transparent: true,
        depthWrite: false,
      });
      disposables.push(labelMat);
      const labelMesh = new THREE.Mesh(labelGeo, labelMat);
      labelMesh.position.set(-PW / 2 + 0.46, PY - PH / 2 - 0.42, 0.02);
      group.add(labelMesh);

      scene.add(group);
      slots.push({ mesh: printMesh, angle, isOuter, item, idx: imgIdx });
    };

    for (let s = 0; s < OUTER_COUNT; s++) {
      addSlot((s * Math.PI * 2) / OUTER_COUNT, 17.98, true, s % images.length);
    }
    for (let k = 0; k < INNER_COUNT; k++) {
      addSlot(
        ((k + 0.5) * Math.PI * 2) / INNER_COUNT,
        12.22,
        false,
        (k + 3) % images.length
      );
    }

    // Camera pose state
    const isSmall = window.innerWidth < 820;
    const D = isSmall ? 0.14 + 0.9 * STEP : 0.14;
    const WALK = isSmall
      ? { r: 15.4, yaw: -0.42, y: 1.9, pitch: -0.1 }
      : { r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 };

    const pose = {
      th: D + (reducedMotion ? 0 : 0.16),
      targetTh: D,
      r: WALK.r - (reducedMotion ? 0 : 0.35),
      yaw: WALK.yaw,
      y: WALK.y,
      pitch: WALK.pitch,
    };

    let focusSlot: PrintSlot | null = null;
    let glide: {
      active: boolean;
      t: number;
      dur: number;
      from: { th: number; r: number; yaw: number; y: number; pitch: number };
      to: { th: number; r: number; yaw: number; y: number; pitch: number };
    } | null = null;

    const startGlide = (
      to: { th: number; r: number; yaw: number; y: number; pitch: number },
      nextFocus: PrintSlot | null
    ) => {
      focusSlot = nextFocus;
      setIsFocused(Boolean(nextFocus));
      if (reducedMotion) {
        pose.th = to.th;
        pose.targetTh = to.th;
        pose.r = to.r;
        pose.yaw = to.yaw;
        pose.y = to.y;
        pose.pitch = to.pitch;
        glide = null;
        return;
      }
      glide = {
        active: true,
        t: 0,
        dur: 0.95,
        from: {
          th: pose.th,
          r: pose.r,
          yaw: pose.yaw,
          y: pose.y,
          pitch: pose.pitch,
        },
        to,
      };
    };

    const stepBack = () => {
      if (!focusSlot) return;
      startGlide({ th: pose.th + D, ...WALK }, null);
    };

    controlsRef.current = {
      step: (dir: number) => {
        if (focusSlot) {
          stepBack();
          return;
        }
        pose.targetTh = (Math.round((pose.targetTh - D) / STEP) - dir) * STEP + D;
      },
      stepBack,
    };

    // Raycaster & pointer interaction
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragging = false;
    let dragMoved = false;
    let startX = 0;
    let startY = 0;
    let startTh = 0;

    const dom = renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      dragMoved = false;
      startX = e.clientX;
      startY = e.clientY;
      startTh = pose.targetTh;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = dom.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (dragging) {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.hypot(dx, dy) > 6) {
          dragMoved = true;
          if (focusSlot) stepBack();
          const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
          const mult = window.innerWidth < 820 ? 0.0042 : 0.0022;
          pose.targetTh = startTh + delta * mult;
        }
      }

      if (focusSlot) {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObject(focusSlot.mesh);
        setHoverPill({
          x: e.clientX,
          y: e.clientY,
          visible: hits.length > 0,
        });
      } else {
        setHoverPill((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (dragMoved) return;

      const rect = dom.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(slots.map((s) => s.mesh));

      if (!hits.length) {
        if (focusSlot) stepBack();
        return;
      }

      const hitSlot = slots.find((s) => s.mesh === hits[0].object);
      if (!hitSlot) return;

      if (focusSlot === hitSlot) {
        openLightbox(hitSlot.idx);
        return;
      }

      // Pick shortest angle copy within ±π
      let targetAngle = hitSlot.angle;
      while (targetAngle - pose.th > Math.PI) targetAngle -= Math.PI * 2;
      while (targetAngle - pose.th < -Math.PI) targetAngle += Math.PI * 2;

      const focusPose = hitSlot.isOuter
        ? {
            th: targetAngle,
            r: isSmall ? R - 5.2 : R - 4.26,
            yaw: Math.PI / 2,
            y: isSmall ? PY - 1.05 : PY - 0.52,
            pitch: 0,
          }
        : {
            th: targetAngle,
            r: isSmall ? RIN + 5.2 : RIN + 4.26,
            yaw: -Math.PI / 2,
            y: isSmall ? PY - 1.05 : PY - 0.52,
            pitch: 0,
          };

      startGlide(focusPose, hitSlot);
    };

    const onWheel = (e: WheelEvent) => {
      if (selectedIdx !== null) return;
      e.preventDefault();
      if (focusSlot) stepBack();
      const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      pose.targetTh += -dy * 0.0016;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedIdx !== null) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        controlsRef.current?.step(1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        controlsRef.current?.step(-1);
      } else if (e.key === "Escape" && focusSlot) {
        stepBack();
      }
    };

    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);

    // Intro step-in
    if (!reducedMotion) {
      glide = {
        active: true,
        t: 0,
        dur: 1.4,
        from: { th: pose.th, r: pose.r, yaw: WALK.yaw, y: WALK.y, pitch: WALK.pitch },
        to: { th: D, ...WALK },
      };
    }

    let rafId = 0;
    let last = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (glide && glide.active) {
        glide.t += dt / glide.dur;
        const t = Math.min(1, glide.t);
        const eQuart = 1 - Math.pow(1 - t, 4);
        const eQuad = 1 - Math.pow(1 - t, 2);
        const eCubic = 1 - Math.pow(1 - t, 3);

        pose.th = glide.from.th + (glide.to.th - glide.from.th) * eQuart;
        pose.targetTh = pose.th;
        pose.yaw = glide.from.yaw + (glide.to.yaw - glide.from.yaw) * eQuad;
        pose.r = glide.from.r + (glide.to.r - glide.from.r) * eCubic;
        pose.y = glide.from.y + (glide.to.y - glide.from.y) * eCubic;
        pose.pitch = glide.from.pitch + (glide.to.pitch - glide.from.pitch) * eCubic;

        if (t >= 1) glide.active = false;
      } else if (!focusSlot) {
        if (reducedMotion) {
          pose.th = pose.targetTh;
        } else {
          pose.th += (pose.targetTh - pose.th) * (1 - Math.exp(-dt / 0.36));
        }
      }

      const cosT = Math.cos(pose.th);
      const sinT = Math.sin(pose.th);
      camera.position.set(pose.r * cosT, pose.y, pose.r * sinT);

      const tangX = sinT;
      const tangZ = -cosT;
      const dirX = Math.cos(pose.yaw) * tangX + Math.sin(pose.yaw) * cosT;
      const dirZ = Math.cos(pose.yaw) * tangZ + Math.sin(pose.yaw) * sinT;
      camera.lookAt(
        camera.position.x + dirX,
        camera.position.y + pose.pitch,
        camera.position.z + dirZ
      );

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    const onResize = () => {
      if (!host) return;
      camera.aspect = host.clientWidth / host.clientHeight;
      camera.fov = host.clientWidth >= host.clientHeight ? 56 : 70;
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);

      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (dom.parentNode === host) {
        host.removeChild(dom);
      }
    };
  }, [hallVisible, images, openLightbox, reducedMotion, selectedIdx, viewMode]);

  const activeItem = selectedIdx !== null ? images[selectedIdx] : null;

  return (
    <section
      id="gallery"
      className="relative bg-charcoal text-ivory border-t border-ivory/10"
    >
      {viewMode === "hall" ? (
        <div className="relative w-full h-[85svh] min-h-[540px] overflow-hidden">
          {/* WebGL Curved Corridor */}
          <div
            ref={hallHostRef}
            className="w-full h-full touch-none cursor-grab active:cursor-grabbing"
          />

          {/* Overlay UI */}
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-6 sm:p-10">
            <div className="flex items-start justify-between gap-4">
              <div className="pointer-events-auto flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => controlsRef.current?.step(-1)}
                  aria-label="Walk backward"
                  className="w-11 h-11 rounded-full border border-ivory/75 bg-charcoal/50 text-ivory flex items-center justify-center hover:bg-ivory hover:text-charcoal transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => controlsRef.current?.step(1)}
                  aria-label="Walk forward"
                  className="w-11 h-11 rounded-full border border-ivory/75 bg-charcoal/50 text-ivory flex items-center justify-center hover:bg-ivory hover:text-charcoal transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="text-right text-[10px] uppercase tracking-[0.18em] leading-relaxed text-ivory/80 font-mono">
                {isFocused ? (
                  <>
                    <p>Click the framed photo to open</p>
                    <p>Esc or click away to step back</p>
                  </>
                ) : (
                  <>
                    <p>Scroll or drag to walk the hall</p>
                    <p>Click a framed photograph to look closer</p>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-gold font-mono">
                  You are walking past
                </p>
                <div className="mt-2 flex flex-wrap items-baseline gap-6">
                  <h2 className="font-serif text-5xl sm:text-7xl leading-none font-normal tracking-tight text-ivory">
                    Spaces &amp; Moments
                  </h2>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className="pointer-events-auto text-[11px] uppercase tracking-[0.2em] font-mono border-b border-ivory pb-1 hover:text-gold hover:border-gold transition-colors"
                  >
                    Enter the gallery grid &rarr;
                  </button>
                </div>
              </div>

              {/* View Mode Toggle Pill */}
              <div className="pointer-events-auto inline-flex items-center border border-ivory/35 rounded-full p-1 bg-charcoal/70 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setViewMode("hall")}
                  className="px-4 py-1.5 rounded-full text-[10px] uppercase tracking-[0.18em] font-mono bg-ivory text-charcoal font-semibold"
                >
                  3D Hall
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className="px-4 py-1.5 rounded-full text-[10px] uppercase tracking-[0.18em] font-mono text-ivory/80 hover:text-ivory"
                >
                  List
                </button>
              </div>
            </div>
          </div>

          {/* Floating Hover Pill on Focused Print */}
          {hoverPill.visible && (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed z-30 -translate-x-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-full bg-ivory text-charcoal text-[10px] uppercase tracking-[0.18em] font-mono shadow-lg"
              style={{ left: hoverPill.x, top: hoverPill.y }}
            >
              Open Moment
            </div>
          )}
        </div>
      ) : (
        <div className="bg-ivory-deep/55 text-espresso py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-6 lg:px-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-hairline">
              <div>
                <p className="text-[11px] uppercase tracking-[0.28em] text-olive font-semibold">
                  Spaces &amp; Moments
                </p>
                <h2 className="mt-3 font-serif text-4xl sm:text-6xl font-normal">
                  Inside Bella Cafe
                </h2>
              </div>

              <div className="inline-flex items-center border border-espresso/30 rounded-full p-1 self-start md:self-auto">
                <button
                  type="button"
                  onClick={() => setViewMode("hall")}
                  className="px-4 py-1.5 rounded-full text-[10px] uppercase tracking-[0.18em] font-mono text-espresso hover:text-terracotta"
                >
                  3D Hall
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className="px-4 py-1.5 rounded-full text-[10px] uppercase tracking-[0.18em] font-mono bg-espresso text-ivory font-semibold"
                >
                  List
                </button>
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-12 gap-6">
              {images.map((item, idx) => {
                const colSpan =
                  idx === 0 || idx === 3
                    ? "md:col-span-7"
                    : idx === 1 || idx === 2
                    ? "md:col-span-5"
                    : "md:col-span-6";
                const aspect = idx <= 1 ? "aspect-[16/10]" : "aspect-[4/3]";

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openLightbox(idx)}
                    className={`${colSpan} group relative text-left rounded-2xl overflow-hidden border border-hairline bg-ivory focus:outline-none`}
                  >
                    <div className={`relative w-full ${aspect} overflow-hidden`}>
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        quality={75}
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-espresso/75 via-espresso/10 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 p-6 text-ivory">
                      <span className="text-[10px] uppercase tracking-[0.25em] text-gold">
                        {item.category}
                      </span>
                      <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-normal">
                        {item.title}
                      </h3>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Interactive Lightbox */}
      {activeItem && selectedIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-[90] bg-charcoal/95 text-ivory flex items-center justify-center p-4 sm:p-10"
          onClick={() => setSelectedIdx(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedIdx(null)}
            aria-label="Close gallery lightbox"
            className="absolute top-6 right-6 p-2 text-ivory/80 hover:text-ivory"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedIdx((selectedIdx - 1 + images.length) % images.length);
            }}
            aria-label="Previous photograph"
            className="hidden sm:flex p-3 text-ivory/75 hover:text-ivory"
          >
            <ChevronLeft className="w-7 h-7" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl flex flex-col"
          >
            <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-charcoal border border-ivory/15">
              <Image
                src={activeItem.imageUrl}
                alt={activeItem.title}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>
            <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-gold">
                  {activeItem.category}
                </p>
                <h3 className="mt-1 font-serif text-2xl text-ivory">
                  {activeItem.title}
                </h3>
                <p className="mt-1 text-sm text-ivory/75">{activeItem.caption}</p>
              </div>
              <span className="text-xs tracking-widest text-ivory/60 shrink-0">
                {selectedIdx + 1} / {images.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedIdx((selectedIdx + 1) % images.length);
            }}
            aria-label="Next photograph"
            className="hidden sm:flex p-3 text-ivory/75 hover:text-ivory"
          >
            <ChevronRight className="w-7 h-7" />
          </button>
        </div>
      )}
    </section>
  );
}
