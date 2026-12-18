"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import Link from "next/link";
import { useRef, useState } from "react";
import * as THREE from "three";
import { useCart } from "@/components/CartProvider";
import WatchCanvas from "@/components/watch/WatchCanvas";
import WatchModel from "@/components/watch/WatchModel";
import { STRAPS } from "@/lib/colorways";
import { inr } from "@/lib/format";
import type { Product } from "@/lib/products";

function Showpiece({
  colors,
  exploded,
}: {
  colors: Parameters<typeof WatchModel>[0]["colors"];
  exploded: boolean;
}) {
  const g = useRef<THREE.Group>(null);
  const explodeRef = useRef(0);
  const intro = useRef(0);

  useFrame((state, dt) => {
    intro.current = THREE.MathUtils.damp(intro.current, 1, 1.8, dt);
    explodeRef.current = THREE.MathUtils.damp(
      explodeRef.current,
      exploded ? 0.75 : 0,
      3.2,
      dt,
    );
    const e = 1 - Math.pow(1 - Math.min(intro.current, 1), 3);
    if (g.current) {
      g.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.04;
      g.current.rotation.y = (1 - e) * -2.2;
      g.current.scale.setScalar(0.7 + 0.3 * e);
    }
  });

  return (
    <group ref={g}>
      <WatchModel colors={colors} explodeRef={explodeRef} />
    </group>
  );
}

export default function ProductExperience({ product: p }: { product: Product }) {
  const { add } = useCart();
  const [strap, setStrap] = useState(0);
  const [exploded, setExploded] = useState(false);
  const [added, setAdded] = useState(false);

  const strapColor = STRAPS[strap].color ?? p.strapColor;
  const colors = {
    caseColor: p.caseColor,
    dialColor: p.dialColor,
    accentColor: p.accentColor,
    strapColor,
    handColor: p.handColor,
  };

  function addToBag() {
    add({
      slug: p.slug,
      name: p.name,
      collection: p.collection,
      price: p.priceInr,
      strap: STRAPS[strap].name,
      colors,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  }

  const specs: [string, string][] = [
    ["Case", `${p.caseMm} mm × ${p.thicknessMm} mm`],
    ["Material", p.material],
    ["Movement", p.movement],
    ["Power reserve", `${p.powerReserve} hours`],
    ["Water resistance", `${p.waterM} metres`],
    ["Strap", `${STRAPS[strap].name} leather, 20 mm`],
  ];

  return (
    <div className="lg:grid lg:grid-cols-12">
      {/* 3D viewer */}
      <div className="relative h-[72svh] lg:sticky lg:top-0 lg:col-span-7 lg:h-[100svh]">
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(55% 50% at 50% 48%, ${p.dialColor}88, transparent 75%), radial-gradient(40% 40% at 50% 50%, rgba(195,161,95,.08), transparent)`,
          }}
        />
        <div
          className="display outline-text pointer-events-none absolute inset-0 grid select-none place-items-center text-[30vw] leading-none lg:text-[17vw]"
          aria-hidden
        >
          {p.name.toUpperCase()}
        </div>
        <WatchCanvas cameraZ={8.6} className="!absolute inset-0">
          <Showpiece colors={colors} exploded={exploded} />
          <OrbitControls
            enablePan={false}
            enableZoom={false}
            enableDamping
            dampingFactor={0.06}
            minPolarAngle={Math.PI * 0.32}
            maxPolarAngle={Math.PI * 0.68}
            rotateSpeed={0.7}
          />
        </WatchCanvas>
        <div className="pointer-events-none absolute inset-x-0 bottom-6 flex items-center justify-between px-6 md:px-10">
          <p className="label text-bone/50">Drag to rotate</p>
          <button
            onClick={() => setExploded((x) => !x)}
            className="label pointer-events-auto flex items-center gap-3 border border-white/25 bg-ink/60 px-4 py-2.5 backdrop-blur transition-colors hover:border-brass hover:text-brass"
          >
            <span
              className={`inline-block h-2 w-2 rounded-full ${exploded ? "bg-brass" : "bg-bone/40"}`}
            />
            {exploded ? "Assemble" : "Explode view"}
          </button>
        </div>
      </div>

      {/* details */}
      <div className="relative z-10 bg-ink px-6 pb-28 pt-12 lg:col-span-5 lg:px-14 lg:pb-32 lg:pt-44">
        <nav className="label mb-10 flex gap-3 text-bone/40">
          <Link href="/collection" className="hover:text-bone">
            Collection
          </Link>
          <span>/</span>
          <span className="text-bone/70">{p.collection}</span>
        </nav>
        {p.edition && (
          <p className="label mb-4 inline-block border border-brass/60 px-3 py-1.5 text-brass">
            {p.edition}
          </p>
        )}
        <h1 className="display text-[clamp(3.6rem,7vw,6.5rem)]">{p.name}</h1>
        <p className="display mt-3 text-2xl italic text-brass">{p.tagline}</p>
        <p className="mt-8 text-lg leading-relaxed text-bone/65">{p.description}</p>

        <div className="mt-12">
          <div className="flex items-baseline justify-between">
            <p className="label text-bone/50">Strap</p>
            <p className="label">{STRAPS[strap].name}</p>
          </div>
          <div className="mt-4 flex gap-3">
            {STRAPS.map((s, i) => (
              <button
                key={s.name}
                onClick={() => setStrap(i)}
                aria-label={s.name}
                aria-pressed={i === strap}
                className={`h-11 w-11 rounded-full border-2 transition-all ${
                  i === strap ? "scale-110 border-bone" : "border-transparent"
                }`}
                style={{ background: s.color ?? p.strapColor }}
              >
                {i === 0 && (
                  <span className="label block text-[0.5rem] text-white/80">Std</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 flex items-end justify-between border-t border-white/15 pt-8">
          <div>
            <p className="label text-bone/50">Price · incl. GST</p>
            <p className="display mt-2 text-5xl">{inr(p.priceInr)}</p>
          </div>
          <p className="label text-right text-bone/50">
            {p.stock > 0 ? (
              <>
                <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {p.stock <= 6 ? `Only ${p.stock} left` : "Ships in 10 days"}
              </>
            ) : (
              "Waitlist only"
            )}
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={addToBag}
            disabled={p.stock === 0}
            className="btn flex-1 !py-5"
          >
            {added ? "Added to bag ✓" : "Add to bag"}
          </button>
          <Link href="/cart" className="btn btn-ghost !py-5">
            View bag
          </Link>
        </div>

        <dl className="mt-16 divide-y divide-white/10 border-y border-white/10">
          {specs.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 py-4">
              <dt className="label text-bone/50">{k}</dt>
              <dd className="text-right">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
