'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Gift, Sparkles, Truck } from 'lucide-react';

const CAPTIONS = [
  {
    kicker: 'Season’s Greetings',
    title: 'A Merry Tech Christmas',
    body: 'Scroll to unwrap this season’s biggest laptop, gaming PC and component deals at RD Computers Minuwangoda.',
  },
  {
    kicker: 'Free on selected ASUS laptops',
    title: 'Free ASUS Backpack',
    body: 'Selected ASUS Vivobook models include a free backpack. Check each product for its warranty and inclusions.',
  },
  {
    kicker: 'Unwrap the savings',
    title: 'Christmas Mega Sale 2026',
    body: 'Brand new laptops from Rs. 189,000 and ink tank printers from Rs. 47,500 — while stocks last.',
  },
];

function useCountdown() {
  const [left, setLeft] = useState<{ d: number; h: number; m: number; s: number } | null>(null);
  useEffect(() => {
    const target = new Date('2026-12-25T00:00:00+05:30').getTime();
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setLeft({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff / 3600000) % 24),
        m: Math.floor((diff / 60000) % 60),
        s: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return left;
}

/** Builds a stylised low-poly Christmas scene: tree, star, ornaments, lights, gifts and a floating laptop. */
function buildScene() {
  const root = new THREE.Group();
  const tree = new THREE.Group();
  root.add(tree);

  const green = new THREE.MeshStandardMaterial({ color: 0x0f7a3d, flatShading: true, roughness: 0.65 });
  const darkGreen = new THREE.MeshStandardMaterial({ color: 0x0a5a2c, flatShading: true, roughness: 0.7 });
  const layers = [
    { r: 2.1, h: 2.2, y: 1.2 },
    { r: 1.65, h: 1.9, y: 2.35 },
    { r: 1.2, h: 1.6, y: 3.35 },
    { r: 0.75, h: 1.25, y: 4.2 },
  ];
  layers.forEach((l, i) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(l.r, l.h, 9, 1), i % 2 ? darkGreen : green);
    cone.position.y = l.y;
    cone.rotation.y = i * 0.35;
    tree.add(cone);
  });
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.36, 0.8, 8),
    new THREE.MeshStandardMaterial({ color: 0x5b3a1e, flatShading: true })
  );
  trunk.position.y = 0.05;
  tree.add(trunk);

  // Star
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.42 : 0.18;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  const star = new THREE.Mesh(
    new THREE.ExtrudeGeometry(starShape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 }),
    new THREE.MeshStandardMaterial({ color: 0xffb800, emissive: 0xffb800, emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.3 })
  );
  star.geometry.center();
  star.position.y = 5.05;
  tree.add(star);
  const starLight = new THREE.PointLight(0xffc94d, 6, 6);
  starLight.position.y = 5.05;
  tree.add(starLight);

  // Ornaments
  const ornamentColors = [0xd71920, 0xffb800, 0xe5e7eb, 0x3b82f6];
  const ornamentGeo = new THREE.SphereGeometry(0.13, 16, 12);
  layers.forEach((l, li) => {
    const count = 7 - li;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + li;
      const radius = l.r * 0.82 + 0.06;
      const m = new THREE.Mesh(
        ornamentGeo,
        new THREE.MeshStandardMaterial({ color: ornamentColors[(i + li) % 4], metalness: 0.7, roughness: 0.2 })
      );
      m.position.set(Math.cos(a) * radius, l.y - l.h * 0.32, Math.sin(a) * radius);
      tree.add(m);
    }
  });

  // Spiral fairy lights
  const bulbs: THREE.Mesh[] = [];
  const bulbGeo = new THREE.SphereGeometry(0.055, 8, 6);
  const lightColors = [0xffd35c, 0xff4d4d, 0x7cf29a, 0x7fb6ff];
  for (let i = 0; i < 70; i++) {
    const p = i / 70;
    const y = 0.4 + p * 4.2;
    const r = 2.05 * (1 - p) + 0.12;
    const a = p * Math.PI * 9;
    const mat = new THREE.MeshBasicMaterial({ color: lightColors[i % 4] });
    const b = new THREE.Mesh(bulbGeo, mat);
    b.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    b.userData.phase = Math.random() * Math.PI * 2;
    tree.add(b);
    bulbs.push(b);
  }

  // Gifts
  const gifts = new THREE.Group();
  root.add(gifts);
  const giftData = [
    { s: [0.9, 0.7, 0.9], c: 0xd71920, rib: 0xffb800, p: [-2.1, 0.35, 1.2] },
    { s: [0.7, 0.9, 0.7], c: 0xffffff, rib: 0xd71920, p: [2.0, 0.45, 1.0] },
    { s: [0.6, 0.5, 0.6], c: 0x1f8f4e, rib: 0xffffff, p: [1.2, 0.25, 2.0] },
    { s: [0.8, 0.55, 0.6], c: 0x101114, rib: 0xd71920, p: [-1.0, 0.28, 2.2] },
  ];
  giftData.forEach((g) => {
    const box = new THREE.Group();
    const [w, h, d] = g.s;
    box.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: g.c, roughness: 0.5 })));
    const ribMat = new THREE.MeshStandardMaterial({ color: g.rib, metalness: 0.3, roughness: 0.35 });
    box.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, h + 0.02, 0.12), ribMat));
    box.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, h + 0.02, d + 0.02), ribMat));
    const bow = new THREE.Mesh(new THREE.TorusKnotGeometry(0.09, 0.03, 40, 6), ribMat);
    bow.position.y = h / 2 + 0.08;
    box.add(bow);
    box.position.set(g.p[0], g.p[1], g.p[2]);
    box.rotation.y = Math.random() * Math.PI;
    box.userData.home = box.position.clone();
    gifts.add(box);
  });

  // Floating laptop (RD red screen)
  const laptop = new THREE.Group();
  const shell = new THREE.MeshStandardMaterial({ color: 0x2a2c33, metalness: 0.8, roughness: 0.3 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 1.05), shell);
  laptop.add(base);
  const lid = new THREE.Group();
  const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 0.05), shell);
  lidMesh.position.y = 0.5;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 0.86),
    new THREE.MeshStandardMaterial({ color: 0xd71920, emissive: 0xd71920, emissiveIntensity: 0.75 })
  );
  screen.position.set(0, 0.5, 0.03);
  lid.add(lidMesh, screen);
  lid.position.z = -0.5;
  lid.rotation.x = -0.25;
  laptop.add(lid);
  laptop.position.set(3.2, 3.2, -0.5);
  laptop.rotation.set(0.25, -0.6, 0.05);
  root.add(laptop);

  // Snow ground disc
  const ground = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.4, 0.25, 40),
    new THREE.MeshStandardMaterial({ color: 0xf1f5ff, roughness: 0.95 })
  );
  ground.position.y = -0.45;
  root.add(ground);

  // Snow particles
  const snowCount = 600;
  const pos = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 16;
    pos[i * 3 + 1] = Math.random() * 10 - 1;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 12;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const snow = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.06, transparent: true, opacity: 0.9, depthWrite: false })
  );
  root.add(snow);

  return { root, tree, star, bulbs, gifts, laptop, lid, snow };
}

export function ChristmasScene3D() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressRef = useRef<HTMLDivElement>(null);
  const countdown = useCountdown();

  useEffect(() => {
    const host = canvasHostRef.current;
    const section = sectionRef.current;
    if (!host || !section) return;
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0b1020, 10, 22);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);

    scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x1a1020, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(5, 8, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xff3b3b, 1.4);
    rim.position.set(-6, 3, -4);
    scene.add(rim);

    const s = buildScene();
    scene.add(s.root);

    // Scroll-driven state, tweened by GSAP and read by the render loop
    const state = { rot: 0, camZ: 13, camY: 3.4, lookY: 2.4, giftSpread: 0, laptopOpen: 0, rootX: 0 };

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      state.rootX = w > 900 ? 2.2 : 0;
    };
    resize();
    window.addEventListener('resize', resize);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: reduced ? true : 1.2,
          onUpdate: (self) => {
            if (progressRef.current) progressRef.current.style.transform = `scaleX(${self.progress})`;
          },
        },
      });
      tl.to(state, { rot: Math.PI * 2.2, duration: 3 }, 0)
        .to(state, { camZ: 8.5, camY: 3.0, duration: 1.2 }, 0)
        .to(state, { laptopOpen: 1, duration: 1 }, 0.6)
        .to(state, { camZ: 10.5, camY: 5.2, lookY: 2.0, giftSpread: 1, duration: 1.4 }, 1.4)
        .to(state, { camZ: 9.5, camY: 2.6, lookY: 2.6, duration: 0.4 }, 2.6);

      // Caption crossfades in 3D
      captionRefs.current.forEach((el, i) => {
        if (!el) return;
        const at = i * 1;
        if (i > 0) {
          tl.fromTo(el, { autoAlpha: 0, y: 60, rotateX: -35, z: -120 }, { autoAlpha: 1, y: 0, rotateX: 0, z: 0, duration: 0.35, ease: 'power2.out' }, at);
        }
        if (i < CAPTIONS.length - 1) {
          tl.to(el, { autoAlpha: 0, y: -60, rotateX: 35, z: -120, duration: 0.35, ease: 'power2.in' }, at + 0.65);
        }
      });
    }, section);

    let visible = false;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(section);

    const clock = new THREE.Clock();
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const t = clock.getElapsedTime();
      s.root.position.x = THREE.MathUtils.lerp(s.root.position.x, state.rootX, 0.08);
      s.tree.rotation.y = state.rot + (reduced ? 0 : t * 0.08);
      s.star.rotation.y = t * 1.4;
      s.star.scale.setScalar(1 + Math.sin(t * 3) * 0.06);
      s.bulbs.forEach((b) => {
        const k = 0.55 + 0.45 * Math.sin(t * 4 + b.userData.phase);
        b.scale.setScalar(0.7 + k * 0.6);
      });
      s.gifts.children.forEach((g, i) => {
        const home = g.userData.home as THREE.Vector3;
        const dir = new THREE.Vector3(home.x, 0, home.z).normalize();
        g.position.x = home.x + dir.x * state.giftSpread * 1.4;
        g.position.z = home.z + dir.z * state.giftSpread * 1.4;
        g.position.y = home.y + state.giftSpread * (0.9 + i * 0.35) + Math.sin(t * 1.5 + i) * 0.05 * state.giftSpread;
        g.rotation.y += 0.004 + state.giftSpread * 0.01;
        g.rotation.x = state.giftSpread * Math.sin(t + i) * 0.25;
      });
      s.lid.rotation.x = THREE.MathUtils.lerp(-1.55, -0.25, state.laptopOpen);
      s.laptop.position.y = 3.2 + Math.sin(t * 1.2) * 0.15;
      s.laptop.rotation.y = -0.6 + Math.sin(t * 0.6) * 0.2;

      const p = s.snow.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        let y = p.getY(i) - 0.012;
        if (y < -1) y = 9;
        p.setY(i, y);
      }
      p.needsUpdate = true;

      const portrait = camera.aspect < 1;
      const zoom = portrait ? 1.75 : 1;
      camera.position.set(Math.sin(t * 0.15) * 0.4 + s.root.position.x * 0.35, state.camY * (portrait ? 1.3 : 1), state.camZ * zoom);
      camera.lookAt(s.root.position.x * 0.35, state.lookY - (portrait ? 1.6 : 0), 0);
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ctx.revert();
      window.removeEventListener('resize', resize);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative h-[320vh] bg-[#0b1020]" aria-label="Christmas Mega Sale">
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,#1d2b55_0%,#0b1020_55%,#06080f_100%)]" />
        <div className="absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_20%_80%,rgba(215,25,32,0.35),transparent_45%)]" />
        <div ref={canvasHostRef} className="absolute inset-0 [&>canvas]:w-full [&>canvas]:h-full" />

        <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-6 flex flex-col justify-end md:justify-center pb-28 md:pb-0">
          <div className="relative max-w-lg min-h-[260px] md:min-h-[300px] [perspective:900px]">
            {CAPTIONS.map((c, i) => (
              <div
                key={c.title}
                ref={(el) => {
                  captionRefs.current[i] = el;
                }}
                className="absolute inset-x-0 top-0 rounded-3xl bg-[#0b1020]/55 md:bg-transparent backdrop-blur-sm md:backdrop-blur-0 p-5 md:p-0 [transform-style:preserve-3d]"
                style={{ opacity: i === 0 ? 1 : 0, visibility: i === 0 ? 'visible' : 'hidden' }}
              >
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D71920] text-white text-[11px] font-bold uppercase tracking-widest">
                  <Sparkles className="w-3.5 h-3.5" /> {c.kicker}
                </span>
                <h2 className="mt-4 font-heading font-bold text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.05] tracking-tight">
                  {c.title}
                </h2>
                <p className="mt-4 text-sm sm:text-base text-blue-100/80 leading-relaxed">{c.body}</p>
                {i === CAPTIONS.length - 1 && (
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link href="/shop?tab=offers" className="px-6 py-3 rounded-xl bg-[#D71920] hover:bg-[#B01218] text-white font-semibold text-sm shadow-lg shadow-red-900/40 inline-flex items-center gap-2">
                      <Gift className="w-4 h-4" /> Shop Christmas Offers
                    </Link>
                    <Link href="/shop" className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm inline-flex items-center gap-2">
                      <Truck className="w-4 h-4" /> Browse All
                    </Link>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 md:mt-10 flex gap-2 sm:gap-3" aria-label="Countdown to Christmas">
            {(['d', 'h', 'm', 's'] as const).map((k) => (
              <div key={k} className="w-16 sm:w-20 rounded-2xl bg-white/10 border border-white/15 backdrop-blur px-2 py-2.5 text-center">
                <div className="font-heading font-bold text-2xl sm:text-3xl text-white tabular-nums">
                  {countdown ? String(countdown[k]).padStart(2, '0') : '--'}
                </div>
                <div className="text-[10px] uppercase tracking-widest text-[#FFB800]">
                  {{ d: 'Days', h: 'Hours', m: 'Mins', s: 'Secs' }[k]}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute left-0 right-0 bottom-0 h-1 bg-white/10">
          <div ref={progressRef} className="h-full origin-left bg-gradient-to-r from-[#D71920] via-[#FFB800] to-[#22C55E]" style={{ transform: 'scaleX(0)' }} />
        </div>
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[11px] uppercase tracking-[0.3em] text-white/50 hidden md:block">
          Scroll to unwrap ↓
        </div>
      </div>
    </section>
  );
}
