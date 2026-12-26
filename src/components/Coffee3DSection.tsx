"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSmoothScroll } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

export function Coffee3DSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef({ value: 0 });
  const [useFallback, setUseFallback] = useState(false);
  const [inView, setInView] = useState(false);
  const { reducedMotion } = useSmoothScroll();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      const f = requestAnimationFrame(() => setInView(true));
      return () => cancelAnimationFrame(f);
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { rootMargin: "350px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isMobile = window.innerWidth < 768;
    if (isMobile || reducedMotion) {
      const frame = requestAnimationFrame(() => setUseFallback(true));
      return () => cancelAnimationFrame(frame);
    }
    if (!inView) return;

    const host = canvasHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      const frame = requestAnimationFrame(() => setUseFallback(true));
      return () => cancelAnimationFrame(frame);
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      host.clientWidth / host.clientHeight,
      0.1,
      50
    );
    camera.position.set(0, 2.35, 5.2);
    camera.lookAt(0, 0.25, 0);

    // Warm European cafe lighting
    const ambientLight = new THREE.AmbientLight(0xf5efe4, 1.35);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.4);
    keyLight.position.set(4, 6, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9c530, 0.95);
    rimLight.position.set(-4, 3, -3);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0x69734b, 0.75, 12);
    fillLight.position.set(2, 1.2, 3);
    scene.add(fillLight);

    const cupGroup = new THREE.Group();
    scene.add(cupGroup);

    // Materials
    const ceramicMat = new THREE.MeshStandardMaterial({
      color: 0xf5efe4,
      roughness: 0.28,
      metalness: 0.04,
    });
    const goldRimMat = new THREE.MeshStandardMaterial({
      color: 0xd9c530,
      roughness: 0.34,
      metalness: 0.68,
    });
    const coffeeMat = new THREE.MeshStandardMaterial({
      color: 0x322017,
      roughness: 0.18,
      metalness: 0.05,
    });
    const cremaMat = new THREE.MeshStandardMaterial({
      color: 0xc99c6d,
      roughness: 0.55,
      metalness: 0.02,
    });
    const beanMat = new THREE.MeshStandardMaterial({
      color: 0x171613,
      roughness: 0.48,
      metalness: 0.06,
    });

    // Saucer via LatheGeometry
    const saucerPoints = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.72, 0.01),
      new THREE.Vector2(1.22, 0.08),
      new THREE.Vector2(1.42, 0.16),
      new THREE.Vector2(1.44, 0.19),
      new THREE.Vector2(1.38, 0.2),
      new THREE.Vector2(0.75, 0.05),
      new THREE.Vector2(0, 0.04),
    ];
    const saucerGeo = new THREE.LatheGeometry(saucerPoints, 64);
    const saucer = new THREE.Mesh(saucerGeo, ceramicMat);
    saucer.position.y = -0.04;
    cupGroup.add(saucer);

    // Ceramic Cup via LatheGeometry
    const cupPoints = [
      new THREE.Vector2(0, 0.04),
      new THREE.Vector2(0.46, 0.04),
      new THREE.Vector2(0.62, 0.24),
      new THREE.Vector2(0.78, 0.65),
      new THREE.Vector2(0.84, 1.04),
      new THREE.Vector2(0.82, 1.07),
      new THREE.Vector2(0.76, 1.04),
      new THREE.Vector2(0.7, 0.65),
      new THREE.Vector2(0.54, 0.24),
      new THREE.Vector2(0, 0.14),
    ];
    const cupGeo = new THREE.LatheGeometry(cupPoints, 64);
    const cup = new THREE.Mesh(cupGeo, ceramicMat);
    cupGroup.add(cup);

    // Subtle Muted Gold Rim
    const rimGeo = new THREE.TorusGeometry(0.8, 0.018, 16, 64);
    const rim = new THREE.Mesh(rimGeo, goldRimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 1.055;
    cupGroup.add(rim);

    // Cup Handle
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.76, 0.88, 0),
      new THREE.Vector3(1.14, 0.86, 0),
      new THREE.Vector3(1.15, 0.48, 0),
      new THREE.Vector3(0.68, 0.36, 0),
    ]);
    const handleGeo = new THREE.TubeGeometry(handleCurve, 32, 0.068, 16, false);
    const handle = new THREE.Mesh(handleGeo, ceramicMat);
    cupGroup.add(handle);

    // Espresso surface + crema ring
    const coffeeGeo = new THREE.CircleGeometry(0.73, 48);
    const coffee = new THREE.Mesh(coffeeGeo, coffeeMat);
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.y = 0.92;
    cupGroup.add(coffee);

    const cremaGeo = new THREE.RingGeometry(0.32, 0.72, 48);
    const crema = new THREE.Mesh(cremaGeo, cremaMat);
    crema.rotation.x = -Math.PI / 2;
    crema.position.y = 0.922;
    cupGroup.add(crema);

    // Orbiting Roasted Coffee Beans
    const beanGroup = new THREE.Group();
    scene.add(beanGroup);

    const beanGeo = new THREE.SphereGeometry(0.11, 20, 16);
    beanGeo.scale(1.35, 0.78, 0.95);
    const seamGeo = new THREE.BoxGeometry(0.22, 0.025, 0.02);

    const beanConfigs = [
      { angle: 0.4, radius: 1.85, y: 0.65, rot: [0.3, 0.8, 0.2] },
      { angle: 1.4, radius: 2.1, y: 1.15, rot: [0.9, 0.2, 0.5] },
      { angle: 2.3, radius: 1.75, y: 0.25, rot: [0.2, 1.1, 0.4] },
      { angle: 3.3, radius: 2.2, y: 0.9, rot: [0.6, 0.4, 0.9] },
      { angle: 4.3, radius: 1.9, y: 1.35, rot: [0.4, 0.9, 0.1] },
      { angle: 5.3, radius: 2.05, y: 0.35, rot: [0.8, 0.3, 0.6] },
    ];

    const beans: THREE.Group[] = [];
    beanConfigs.forEach((cfg) => {
      const singleBean = new THREE.Group();
      const body = new THREE.Mesh(beanGeo, beanMat);
      const seam = new THREE.Mesh(seamGeo, coffeeMat);
      seam.position.y = 0.075;
      singleBean.add(body);
      singleBean.add(seam);
      singleBean.position.set(
        Math.cos(cfg.angle) * cfg.radius,
        cfg.y,
        Math.sin(cfg.angle) * cfg.radius
      );
      singleBean.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      beanGroup.add(singleBean);
      beans.push(singleBean);
    });

    // ScrollTrigger Scrub
    const scrollTrigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: "top bottom",
      end: "bottom top",
      scrub: 1,
      onUpdate: (self) => {
        progressRef.current.value = self.progress;
      },
    });

    let rafId = 0;
    const timer = new THREE.Timer();
    timer.connect(document);

    const animate = () => {
      const t = timer.getElapsed();
      const p = progressRef.current.value;

      cupGroup.rotation.y = p * Math.PI * 1.35 + t * 0.12;
      cupGroup.rotation.x = Math.sin(p * Math.PI) * 0.14;
      cupGroup.position.y = Math.sin(t * 1.1) * 0.04;

      beanGroup.rotation.y = -p * Math.PI * 0.9 + t * 0.08;
      beans.forEach((b, idx) => {
        b.position.y += Math.sin(t * 1.4 + idx) * 0.0012;
        b.rotation.x += 0.003;
      });

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    animate();

    const handleResize = () => {
      if (!host) return;
      camera.aspect = host.clientWidth / host.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      scrollTrigger.kill();
      cancelAnimationFrame(rafId);

      saucerGeo.dispose();
      cupGeo.dispose();
      rimGeo.dispose();
      handleGeo.dispose();
      coffeeGeo.dispose();
      cremaGeo.dispose();
      beanGeo.dispose();
      seamGeo.dispose();
      ceramicMat.dispose();
      goldRimMat.dispose();
      coffeeMat.dispose();
      cremaMat.dispose();
      beanMat.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [inView, reducedMotion]);

  return (
    <section
      ref={sectionRef}
      aria-label="Signature Coffee Craft"
      className="relative bg-ivory-deep border-y border-hairline py-24 sm:py-32 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-[11px] uppercase tracking-[0.28em] text-olive font-semibold">
              The Daily Ritual
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl leading-[1.08] font-normal text-espresso">
              Small-batch beans,{" "}
              <span className="italic font-light">unhurried extraction.</span>
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-espresso-muted max-w-md">
              Every cup at Bella begins with freshly ground Arabica, calibrated water temperature,
              and handmade stoneware warmed to hold its aroma from first sip to last.
            </p>
            <div className="pt-2 flex items-center gap-8 border-t border-hairline">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-espresso-muted">
                  Roast Profile
                </p>
                <p className="mt-1 font-serif text-xl text-espresso">Medium-Dark Cocoa</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-espresso-muted">
                  Serving Vessel
                </p>
                <p className="mt-1 font-serif text-xl text-espresso">Warm Ivory Stoneware</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 relative h-[360px] sm:h-[460px] w-full flex items-center justify-center">
            {useFallback ? (
              <div className="relative w-full h-full max-w-lg rounded-2xl overflow-hidden border border-hairline">
                <Image
                  src="/images/gallery-barista.jpg"
                  alt="Espresso extraction into handmade ceramic cup at Bella Cafe"
                  fill
                  quality={75}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            ) : (
              <div
                ref={canvasHostRef}
                className="w-full h-full cursor-grab active:cursor-grabbing"
                aria-hidden="true"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
