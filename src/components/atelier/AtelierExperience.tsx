"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import WatchCanvas from "@/components/watch/WatchCanvas";
import WatchModel, { PART_ORDER, type PartName } from "@/components/watch/WatchModel";
import { HOME_COLORWAYS } from "@/lib/colorways";

const CHAPTERS: Record<PartName, { title: string; body: string; spec: [string, string][] }> = {
  crystal: {
    title: "Domed sapphire crystal",
    body: "Grown in a furnace at 2,000 °C, then cut and polished for six hours. Only a diamond can scratch it. The inner face carries an anti-reflective coat so the dial stays legible at any angle.",
    spec: [["Hardness", "9 Mohs"], ["Thickness", "2.2 mm"]],
  },
  bezel: {
    title: "Coin-edge bezel",
    body: "A hundred and thirty-two flutes, milled one at a time on a hand-fed lathe. It's the part your thumb touches first, so it is the part we refuse to rush.",
    spec: [["Flutes", "132"], ["Finish", "Brushed + polished"]],
  },
  hands: {
    title: "Dauphine hands",
    body: "Cut from solid steel, bevelled and then polished at three different angles, so they flash light as they sweep. The seconds hand carries a tiny counterweight to stay true.",
    spec: [["Hands", "3, hand-set"], ["Seconds", "Sweeping"]],
  },
  dial: {
    title: "Sunburst dial",
    body: "Brass, brushed in rays from the centre and lacquered in four thin coats. Indices are applied one at a time with tweezers, and the date window is cut to a tenth of a millimetre.",
    spec: [["Base", "Brass"], ["Indices", "Applied, 11"]],
  },
  case: {
    title: "Case, lugs & crown",
    body: "Forty-one machining steps take a bar of 316L steel to a finished case. The lugs are curved to sit flat on a small wrist, and the screw-down crown is knurled by hand.",
    spec: [["Steel", "316L"], ["Steps", "41"]],
  },
  movement: {
    title: "Calibre K-01",
    body: "Two hundred and thirty-seven parts, thirty-one ruby jewels and a gold-plated rotor that winds the mainspring with every flick of your wrist. Eighty hours of reserve, regulated in six positions.",
    spec: [["Frequency", "28,800 vph"], ["Reserve", "80 hours"]],
  },
  caseback: {
    title: "Numbered caseback",
    body: "Engraved with your watch's number and the initials of the watchmaker who built it. Take it back to us in thirty years and the same hands will open it.",
    spec: [["Engraving", "Laser + hand"], ["Warranty", "5 years"]],
  },
};

const lerp = THREE.MathUtils.lerp;
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};

function AtelierWatch({
  progress,
  active,
  labels,
}: {
  progress: React.MutableRefObject<number>;
  active: PartName | null;
  labels: boolean;
}) {
  const g = useRef<THREE.Group>(null);
  const explodeRef = useRef(0);
  const cur = useRef({ ry: -0.3, rx: 0.1, e: 0, intro: 0 });
  const size = useThree((s) => s.size);
  const viewport = useThree((s) => s.viewport);

  useFrame((_, dt) => {
    const p = progress.current;
    const target = smooth(0.05, 0.25, p) * (1 - smooth(0.9, 0.99, p));
    const c = cur.current;
    c.intro = THREE.MathUtils.damp(c.intro, 1, 1.6, dt);
    c.e = THREE.MathUtils.damp(c.e, target, 3.5, dt);
    c.ry = THREE.MathUtils.damp(c.ry, lerp(-0.3, -0.95, c.e) + (p - 0.5) * 0.25 * c.e, 3, dt);
    c.rx = THREE.MathUtils.damp(c.rx, lerp(0.08, 0.32, c.e), 3, dt);
    explodeRef.current = c.e;
    const mobile = size.width < 768;
    if (g.current) {
      const i = 1 - Math.pow(1 - Math.min(c.intro, 1), 3);
      g.current.position.x = mobile ? 0 : viewport.width * 0.16;
      g.current.position.y = mobile ? viewport.height * 0.16 : 0;
      g.current.rotation.y = c.ry + (1 - i) * -1.5;
      g.current.rotation.x = c.rx;
      g.current.scale.setScalar((mobile ? 0.5 : 0.82 + 0.1 * (1 - c.e)) * (0.7 + 0.3 * i));
    }
  });

  return (
    <group ref={g}>
      <WatchModel
        colors={HOME_COLORWAYS[0]}
        explodeRef={explodeRef}
        labels={labels}
        activePart={active}
      />
    </group>
  );
}

export default function AtelierExperience() {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [idx, setIdx] = useState(-1);
  const [labels, setLabels] = useState(true);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    setLabels(window.innerWidth >= 768);
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    progress.current = v;
    let next = -1;
    if (v >= 0.2 && v < 0.93) {
      next = Math.min(
        PART_ORDER.length - 1,
        Math.floor(((v - 0.2) / (0.93 - 0.2)) * PART_ORDER.length),
      );
    } else if (v >= 0.93) next = 99;
    setIdx((prev) => (prev === next ? prev : next));
  });

  const part = idx >= 0 && idx < PART_ORDER.length ? PART_ORDER[idx] : null;
  const ch = part ? CHAPTERS[part] : null;

  return (
    <div ref={ref} className="relative h-[900svh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(50% 55% at 66% 50%, rgba(195,161,95,0.11), transparent 70%)",
          }}
        />
        <WatchCanvas cameraZ={9} className="!absolute inset-0">
          <AtelierWatch progress={progress} active={part} labels={labels} />
        </WatchCanvas>

        {/* chapter text */}
        <div className="pointer-events-none absolute inset-0 flex items-end px-6 pb-24 md:items-center md:px-10 md:pb-0">
          <div className="mx-auto w-full max-w-[1500px]">
            <div className="min-h-[300px] max-w-md md:min-h-[360px]">
              <AnimatePresence mode="wait">
                {ch && part ? (
                  <motion.div
                    key={part}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <p className="label text-brass">
                      {String(idx + 1).padStart(2, "0")} / {String(PART_ORDER.length).padStart(2, "0")}
                    </p>
                    <h2 className="display mt-5 text-[clamp(2.2rem,4.4vw,4rem)]">{ch.title}</h2>
                    <p className="mt-5 text-base leading-relaxed text-bone/70 md:text-lg">{ch.body}</p>
                    <dl className="mt-6 flex gap-10 border-t border-white/15 pt-5">
                      {ch.spec.map(([k, v]) => (
                        <div key={k}>
                          <dt className="label text-bone/45">{k}</dt>
                          <dd className="mt-1.5">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </motion.div>
                ) : idx === 99 ? (
                  <motion.div
                    key="outro"
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    <p className="label text-brass">Assembled</p>
                    <h2 className="display mt-5 text-[clamp(2.2rem,4.4vw,4rem)]">
                      Seven parts, one
                      <br />
                      patient afternoon.
                    </h2>
                  </motion.div>
                ) : (
                  <motion.div
                    key="intro"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <p className="label text-brass">Anatomy of a Kaal</p>
                    <h2 className="display mt-5 text-[clamp(2.2rem,4.4vw,4rem)]">
                      Keep scrolling.
                      <br />
                      We&apos;ll take it apart.
                    </h2>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* progress rail */}
        <div className="pointer-events-none absolute bottom-8 left-6 right-6 flex items-center gap-1.5 md:left-10 md:right-auto md:w-[26rem]">
          {PART_ORDER.map((n, i) => (
            <div key={n} className="h-px flex-1 bg-white/15">
              <div
                className="h-px bg-brass transition-all duration-500"
                style={{ width: idx >= i ? "100%" : "0%" }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
