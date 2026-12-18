"use client";

import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import WatchCanvas from "@/components/watch/WatchCanvas";
import WatchModel from "@/components/watch/WatchModel";
import { HOME_COLORWAYS, type WatchColors } from "@/lib/colorways";

type KF = { x: number; y: number; s: number; ry: number; rx: number; e: number };

// keyframes: one per [data-stage] element, interpolated by scroll position
const KEYS: KF[] = [
  { x: 0.3, y: 0, s: 1.2, ry: -0.38, rx: 0.1, e: 0 }, // hero
  { x: -0.3, y: 0, s: 1.1, ry: -1.0, rx: 0.06, e: 0 }, // philosophy: profile + crown
  { x: 0.26, y: 0, s: 0.86, ry: -0.62, rx: 0.42, e: 1 }, // movement: exploded
  { x: 0, y: -0.03, s: 0.9, ry: 0.0, rx: 0, e: 0 }, // colourways
  { x: 0, y: -0.03, s: 0.9, ry: 0.0, rx: 0, e: 0 }, // handoff
];

const lerp = THREE.MathUtils.lerp;

function ScrollWatch({
  colors,
  explodeRef,
}: {
  colors: WatchColors;
  explodeRef: React.MutableRefObject<number>;
}) {
  const g = useRef<THREE.Group>(null);
  const cur = useRef({ x: 0, y: 0, s: 0.5, ry: -2, rx: 0, e: 0, intro: 0 });
  const pointer = useRef({ x: 0, y: 0 });
  const viewport = useThree((s) => s.viewport);
  const size = useThree((s) => s.size);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame((state, dt) => {
    const stages = document.querySelectorAll<HTMLElement>("[data-stage]");
    const y = window.scrollY;
    const tops = Array.from(stages).map(
      (el) => el.getBoundingClientRect().top + y,
    );
    let f = 0;
    const last = tops.length - 1;
    if (last > 0) {
      if (y >= tops[last]) f = last;
      else if (y > tops[0]) {
        for (let i = 0; i < last; i++) {
          if (y >= tops[i] && y < tops[i + 1]) {
            f = i + (y - tops[i]) / (tops[i + 1] - tops[i]);
            break;
          }
        }
      }
    }
    const i = Math.min(Math.floor(f), KEYS.length - 2);
    let t = Math.min(Math.max(f - i, 0), 1);
    t = t * t * (3 - 2 * t);
    const a = KEYS[i];
    const b = KEYS[Math.min(i + 1, KEYS.length - 1)];

    const mobile = size.width < 768;
    const tx = mobile ? 0 : lerp(a.x, b.x, t) * viewport.width * 0.5;
    const ty =
      lerp(a.y, b.y, t) * viewport.height +
      (mobile ? viewport.height * 0.2 : 0);
    const ts = lerp(a.s, b.s, t) * (mobile ? 0.62 : Math.min(1, viewport.width / 7.5 + 0.35));
    const c = cur.current;
    c.intro = THREE.MathUtils.damp(c.intro, 1, 1.6, dt);
    c.x = THREE.MathUtils.damp(c.x, tx, 4, dt);
    c.y = THREE.MathUtils.damp(c.y, ty, 4, dt);
    c.s = THREE.MathUtils.damp(c.s, ts, 4, dt);
    c.ry = THREE.MathUtils.damp(c.ry, lerp(a.ry, b.ry, t), 4, dt);
    c.rx = THREE.MathUtils.damp(c.rx, lerp(a.rx, b.rx, t), 4, dt);
    c.e = THREE.MathUtils.damp(c.e, lerp(a.e, b.e, t), 4, dt);
    explodeRef.current = c.e;

    const el = state.clock.elapsedTime;
    const grp = g.current;
    if (grp) {
      const intro = 1 - Math.pow(1 - Math.min(c.intro, 1), 3);
      grp.position.set(c.x, c.y + Math.sin(el * 0.8) * 0.05, 0);
      grp.scale.setScalar(c.s * (0.82 + 0.18 * intro));
      grp.rotation.y = c.ry + (1 - intro) * -1.6 + pointer.current.x * 0.22 + Math.sin(el * 0.4) * 0.06;
      grp.rotation.x = c.rx + pointer.current.y * 0.12;
      grp.rotation.z = (1 - intro) * 0.4;
    }
  });

  return (
    <group ref={g}>
      <WatchModel colors={colors} explodeRef={explodeRef} />
    </group>
  );
}

function LiveClock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const tick = () =>
      setT(
        new Date().toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{t || "--:--:--"}</span>;
}

export default function HomeExperience() {
  const [cw, setCw] = useState(0);
  const [live, setLive] = useState(true);
  const explodeRef = useRef(0);
  const bigRef = useRef<HTMLDivElement>(null);
  const colors = HOME_COLORWAYS[cw];

  useEffect(() => {
    let lastLive = true;
    const onScroll = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      if (bigRef.current) {
        bigRef.current.style.opacity = String(Math.max(0, 1 - y / (vh * 0.85)));
        bigRef.current.style.transform = `translate3d(0, ${y * 0.35}px, 0) scale(${1 + y / (vh * 14)})`;
      }
      const end = document.querySelector<HTMLElement>('[data-stage="end"]');
      const next = end ? y < end.offsetTop + 40 : true;
      if (next !== lastLive) {
        lastLive = next;
        setLive(next);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* fixed 3D layer */}
      <div className="fixed inset-0 z-0">
        <div
          ref={bigRef}
          className="display outline-text pointer-events-none absolute inset-0 grid select-none place-items-center text-[38vw] leading-none md:text-[26vw]"
          aria-hidden
        >
          KAAL
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 55% at 62% 50%, rgba(195,161,95,0.10), transparent 70%)",
          }}
        />
        <WatchCanvas frameloop={live ? "always" : "never"} cameraZ={8} className="!absolute inset-0">
          <ScrollWatch colors={colors} explodeRef={explodeRef} />
        </WatchCanvas>
      </div>

      {/* STAGE 0: hero */}
      <section
        data-stage="0"
        className="pointer-events-none relative z-10 flex h-[100svh] flex-col justify-end px-6 pb-14 md:px-10 md:pb-16"
      >
        <div className="mx-auto w-full max-w-[1500px]">
          <p className="label mb-6 flex items-center gap-3 text-brass">
            <span className="inline-block h-1.5 w-1.5 animate-[pulse-dot_2s_infinite] rounded-full bg-ember" />
            Calibre K-01 · Automatic · 80-hour reserve
          </p>
          <h1 className="display max-w-3xl text-[clamp(3.6rem,10vw,9.5rem)]">
            Time, made
            <br />
            <em className="font-normal italic text-brass">slowly.</em>
          </h1>
          <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="pointer-events-auto max-w-md">
              <p className="text-lg leading-relaxed text-bone/70">
                Independent watchmaking from Jaipur. Two hundred and thirty-seven
                parts, one watchmaker, no shortcuts.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/collection" className="btn">
                  View collection
                </Link>
                <Link href="/atelier" className="btn btn-ghost">
                  Enter the atelier
                </Link>
              </div>
            </div>
            <div className="label hidden text-right text-bone/50 md:block">
              <p>The watch above is running</p>
              <p className="mt-1 text-bone">
                IST <LiveClock />
              </p>
              <p className="mt-6">Scroll ↓</p>
            </div>
          </div>
        </div>
      </section>

      {/* STAGE 1: philosophy */}
      <section
        data-stage="1"
        className="pointer-events-none relative z-10 flex h-[100svh] items-end px-6 pb-20 md:items-center md:px-10 md:pb-0"
      >
        <div className="mx-auto flex w-full max-w-[1500px] md:justify-end">
          <div className="max-w-xl">
            <p className="label text-brass">01 — Philosophy</p>
            <h2 className="display mt-6 text-[clamp(2.4rem,5.4vw,5rem)]">
              A watch should outlast the person who bought it.
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-bone/70">
              So we draw every case with a thick, honest profile, mill the
              bezel by hand and choose steel that will take forty years of
              scratches and call them character.
            </p>
          </div>
        </div>
      </section>

      {/* STAGE 2: movement */}
      <section
        data-stage="2"
        className="pointer-events-none relative z-10 flex h-[100svh] items-end px-6 pb-20 md:items-center md:px-10 md:pb-0"
      >
        <div className="mx-auto w-full max-w-[1500px]">
          <div className="max-w-xl">
            <p className="label text-brass">02 — Movement</p>
            <h2 className="display mt-6 text-[clamp(2.4rem,5.4vw,5rem)]">
              237 parts. Not one of them hurried.
            </h2>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-white/15 pt-6">
              {[
                ["31", "Jewels"],
                ["28.8k", "Beats / hr"],
                ["80h", "Reserve"],
              ].map(([n, l]) => (
                <div key={l}>
                  <dt className="display text-4xl md:text-5xl">{n}</dt>
                  <dd className="label mt-2 text-bone/50">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* STAGE 3: colourways */}
      <section
        data-stage="3"
        className="pointer-events-none relative z-10 flex h-[100svh] flex-col justify-between px-6 pb-12 pt-28 md:px-10"
      >
        <div className="mx-auto w-full max-w-[1500px] text-center md:text-left">
          <p className="label text-brass">03 — Colourways</p>
          <h2 className="display mt-4 text-[clamp(2.4rem,5.4vw,5rem)]">
            Choose your hour.
          </h2>
        </div>
        <div className="pointer-events-auto mx-auto w-full max-w-[1500px]">
          <div className="flex flex-col items-center gap-6 md:flex-row md:items-end md:justify-between">
            <div className="text-center md:text-left">
              <p className="label text-bone/50">Now showing</p>
              <p className="display mt-2 text-4xl">{colors.name}</p>
              <Link
                href={`/collection/${colors.slug}`}
                className="label mt-3 inline-block border-b border-brass pb-1 text-brass hover:text-bone"
              >
                Meet the {colors.note} →
              </Link>
            </div>
            <div className="flex gap-3 md:gap-4">
              {HOME_COLORWAYS.map((c, i) => (
                <button
                  key={c.name}
                  onClick={() => setCw(i)}
                  aria-label={c.name}
                  aria-pressed={i === cw}
                  className={`group relative h-16 w-16 rounded-full border transition-all duration-500 md:h-20 md:w-20 ${
                    i === cw
                      ? "scale-110 border-bone"
                      : "border-white/20 hover:border-white/60"
                  }`}
                  style={{
                    background: `radial-gradient(circle at 35% 30%, ${c.dialColor}, #000 140%)`,
                    boxShadow: `inset 0 0 0 5px ${c.caseColor}`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
