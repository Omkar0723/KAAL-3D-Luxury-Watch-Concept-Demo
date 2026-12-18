"use client";

import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import {
  useEffect,
  useMemo,
  useRef,
  type MutableRefObject,
  type ReactNode,
} from "react";
import type { WatchColors } from "@/lib/colorways";

/* ------------------------------------------------------------------ */
/*  Procedural helpers                                                 */
/* ------------------------------------------------------------------ */

function makeDialTexture(dial: string, accent: string) {
  const s = 1024;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const ctx = c.getContext("2d")!;
  const mid = s / 2;

  ctx.fillStyle = dial;
  ctx.fillRect(0, 0, s, s);

  // sunburst / brushed rays
  if (typeof ctx.createConicGradient === "function") {
    const g = ctx.createConicGradient(0, mid, mid);
    const n = 180;
    for (let i = 0; i <= n; i++) {
      const a = i % 2 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.12)";
      g.addColorStop(i / n, a);
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }

  // fine radial grain
  for (let i = 0; i < 2600; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * mid;
    ctx.fillStyle =
      Math.random() > 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.05)";
    ctx.fillRect(mid + Math.cos(a) * r, mid + Math.sin(a) * r, 2, 2);
  }

  // vignette
  const rg = ctx.createRadialGradient(mid, mid, mid * 0.2, mid, mid, mid);
  rg.addColorStop(0, "rgba(255,255,255,0.08)");
  rg.addColorStop(0.7, "rgba(0,0,0,0)");
  rg.addColorStop(1, "rgba(0,0,0,0.32)");
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, s, s);

  // minute track
  ctx.strokeStyle = accent;
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const five = i % 5 === 0;
    ctx.lineWidth = five ? 5 : 2.4;
    ctx.globalAlpha = five ? 0.9 : 0.6;
    const r1 = mid * 0.9;
    const r2 = mid * (five ? 0.84 : 0.865);
    ctx.beginPath();
    ctx.moveTo(mid + Math.sin(a) * r1, mid - Math.cos(a) * r1);
    ctx.lineTo(mid + Math.sin(a) * r2, mid - Math.cos(a) * r2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // text
  ctx.fillStyle = accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const cx = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  cx.letterSpacing = "22px";
  ctx.font = '600 74px "Times New Roman", Georgia, serif';
  ctx.fillText("KAAL", mid + 11, s * 0.3);
  cx.letterSpacing = "8px";
  ctx.font = '500 26px "Helvetica Neue", Arial, sans-serif';
  ctx.globalAlpha = 0.85;
  ctx.fillText("AUTOMATIC", mid + 4, s * 0.7);
  ctx.globalAlpha = 0.55;
  ctx.font = '500 20px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText("MADE BY HAND  ·  80H", mid + 4, s * 0.745);
  ctx.globalAlpha = 1;
  cx.letterSpacing = "0px";

  // date window at 3
  const wx = mid + mid * 0.54;
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(wx - 56, mid - 40, 112, 80);
  ctx.fillStyle = "#efeadc";
  ctx.fillRect(wx - 52, mid - 36, 104, 72);
  ctx.fillStyle = "#1a1917";
  ctx.font = '600 52px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(String(new Date().getDate()), wx, mid + 3);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeLeatherTexture(base: string, holes: boolean) {
  const w = 256;
  const h = 768;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 7000; i++) {
    ctx.fillStyle =
      Math.random() > 0.5 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.08)";
    const r = Math.random() * 2.4 + 0.6;
    ctx.beginPath();
    ctx.arc(Math.random() * w, Math.random() * h, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // edge darkening
  const eg = ctx.createLinearGradient(0, 0, w, 0);
  eg.addColorStop(0, "rgba(0,0,0,0.35)");
  eg.addColorStop(0.07, "rgba(0,0,0,0)");
  eg.addColorStop(0.93, "rgba(0,0,0,0)");
  eg.addColorStop(1, "rgba(0,0,0,0.35)");
  ctx.fillStyle = eg;
  ctx.fillRect(0, 0, w, h);
  // stitching
  ctx.strokeStyle = "rgba(236,226,200,0.75)";
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 9]);
  for (const x of [w * 0.1, w * 0.9]) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  if (holes) {
    ctx.fillStyle = "rgba(0,0,0,0.75)";
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(w / 2, h * (0.4 + i * 0.075), 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function ribbon(
  points: THREE.Vector3[],
  w0: number,
  w1: number,
  thick: number,
  seg = 56,
) {
  const curve = new THREE.CatmullRomCurve3(points);
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const side = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    const p = curve.getPoint(t);
    const tan = curve.getTangent(t);
    const n = new THREE.Vector3().crossVectors(side, tan).normalize();
    const w = THREE.MathUtils.lerp(w0, w1, t) / 2;
    const h = thick / 2;
    const corners = [
      [-w, -h],
      [w, -h],
      [w, h],
      [-w, h],
    ];
    for (let s = 0; s < 4; s++) {
      for (let k = 0; k < 2; k++) {
        const [cx, cy] = corners[(s + k) % 4];
        pos.push(
          p.x + side.x * cx + n.x * cy,
          p.y + side.y * cx + n.y * cy,
          p.z + side.z * cx + n.z * cy,
        );
        let u = 0.5;
        if (s === 0) u = k;
        if (s === 2) u = 1 - k;
        uv.push(u, t);
      }
    }
  }
  for (let i = 0; i < seg; i++) {
    for (let s = 0; s < 4; s++) {
      const a = i * 8 + s * 2;
      idx.push(a, a + 8, a + 1, a + 1, a + 8, a + 9);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function gearGeometry(
  r: number,
  teeth: number,
  depth: number,
  hole: number,
  windows: number,
  thickness = 0.018,
) {
  const sh = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  const pt = (a: number, rad: number) =>
    [Math.cos(a) * rad, Math.sin(a) * rad] as const;
  const rIn = r - depth;
  for (let k = 0; k < teeth; k++) {
    const a = k * step;
    const seq: [number, number][] = [
      [a, rIn],
      [a + 0.12 * step, r],
      [a + 0.45 * step, r],
      [a + 0.57 * step, rIn],
    ];
    seq.forEach(([aa, rr], i) => {
      const [x, y] = pt(aa, rr);
      if (k === 0 && i === 0) sh.moveTo(x, y);
      else sh.lineTo(x, y);
    });
  }
  sh.closePath();
  const h = new THREE.Path();
  h.absarc(0, 0, hole, 0, Math.PI * 2, true);
  sh.holes.push(h);
  for (let i = 0; i < windows; i++) {
    const a = (i / windows) * Math.PI * 2;
    const w = new THREE.Path();
    w.absarc(
      Math.cos(a) * rIn * 0.55,
      Math.sin(a) * rIn * 0.55,
      rIn * 0.2,
      0,
      Math.PI * 2,
      true,
    );
    sh.holes.push(w);
  }
  return new THREE.ExtrudeGeometry(sh, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 6,
  });
}

function handGeometry(len: number, tail: number, wid: number, depth: number) {
  const s = new THREE.Shape();
  s.moveTo(0, -tail);
  s.lineTo(-wid * 0.55, 0);
  s.lineTo(-wid, len * 0.18);
  s.lineTo(0, len);
  s.lineTo(wid, len * 0.18);
  s.lineTo(wid * 0.55, 0);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.4,
    bevelSize: wid * 0.1,
    bevelSegments: 1,
  });
}

function rotorGeometry() {
  const s = new THREE.Shape();
  s.absarc(0, 0, 0.72, Math.PI * 0.02, Math.PI * 0.98, false);
  s.lineTo(-0.2, 0);
  s.absarc(0, 0, 0.2, Math.PI, 0, true);
  s.closePath();
  const h = new THREE.Path();
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * (0.22 + i * 0.185);
    const hp = new THREE.Path();
    hp.absarc(Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0.075, 0, Math.PI * 2, true);
    s.holes.push(hp);
  }
  void h;
  return new THREE.ExtrudeGeometry(s, {
    depth: 0.025,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 1,
  });
}

/* ------------------------------------------------------------------ */
/*  Parts layout (z positions in world space, explode multipliers)     */
/* ------------------------------------------------------------------ */

export const PART_ORDER = [
  "crystal",
  "bezel",
  "hands",
  "dial",
  "case",
  "movement",
  "caseback",
] as const;
export type PartName = (typeof PART_ORDER)[number];

const PARTS: Record<PartName, { base: number; mult: number; label: string; y: number }> = {
  crystal: { base: 0, mult: 2.1, label: "Sapphire crystal", y: 0.8 },
  bezel: { base: 0, mult: 1.5, label: "Coin-edge bezel", y: 0.45 },
  hands: { base: 0, mult: 0.9, label: "Dauphine hands", y: 0.1 },
  dial: { base: 0, mult: 0.35, label: "Sunburst dial", y: -0.25 },
  case: { base: 0, mult: -0.3, label: "Case & lugs", y: -0.6 },
  movement: { base: 0, mult: -1.1, label: "Calibre K-01", y: -0.95 },
  caseback: { base: 0, mult: -1.9, label: "Caseback", y: -1.3 },
};

type Props = {
  colors: WatchColors;
  explodeRef?: MutableRefObject<number>;
  labels?: boolean;
  activePart?: PartName | null;
};

const GEARS: { x: number; y: number; r: number; t: number; sp: number; w: number }[] = [
  { x: 0, y: 0, r: 0.24, t: 18, sp: 0.4, w: 5 },
  { x: 0.42, y: 0.18, r: 0.2, t: 16, sp: -0.5, w: 4 },
  { x: -0.38, y: 0.3, r: 0.26, t: 20, sp: -0.36, w: 5 },
  { x: -0.2, y: -0.42, r: 0.2, t: 15, sp: 0.54, w: 4 },
  { x: 0.28, y: -0.4, r: 0.17, t: 13, sp: -0.66, w: 3 },
  { x: -0.52, y: -0.05, r: 0.13, t: 11, sp: 0.8, w: 0 },
  { x: 0.1, y: 0.52, r: 0.14, t: 12, sp: 0.7, w: 0 },
];

function Label({
  name,
  show,
  active,
}: {
  name: PartName;
  show: boolean;
  active: boolean;
}) {
  const p = PARTS[name];
  return (
    <Html
      position={[1.7, p.y, 0]}
      zIndexRange={[20, 0]}
      style={{ pointerEvents: "none" }}
    >
      <div
        className="flex items-center gap-3 whitespace-nowrap transition-all duration-500"
        style={{
          opacity: show ? (active ? 1 : 0.4) : 0,
          transform: `translateX(${show ? 0 : -12}px)`,
        }}
      >
        <span
          className="block h-px transition-all duration-500"
          style={{
            width: active ? 64 : 36,
            background: active ? "#d3b36f" : "#ece6d9",
          }}
        />
        <span
          className="font-mono text-[10px] uppercase tracking-[0.2em]"
          style={{ color: active ? "#d3b36f" : "#ece6d9" }}
        >
          {p.label}
        </span>
      </div>
    </Html>
  );
}

export default function WatchModel({
  colors,
  explodeRef,
  labels = false,
  activePart = null,
}: Props) {
  const { caseColor, dialColor, accentColor, strapColor, handColor } = colors;

  const refs = {
    crystal: useRef<THREE.Group>(null),
    bezel: useRef<THREE.Group>(null),
    hands: useRef<THREE.Group>(null),
    dial: useRef<THREE.Group>(null),
    case: useRef<THREE.Group>(null),
    movement: useRef<THREE.Group>(null),
    caseback: useRef<THREE.Group>(null),
  };
  const hourRef = useRef<THREE.Group>(null);
  const minRef = useRef<THREE.Group>(null);
  const secRef = useRef<THREE.Group>(null);
  const gearRefs = useRef<(THREE.Mesh | null)[]>([]);
  const rotorRef = useRef<THREE.Mesh>(null);
  const knurl = useRef<THREE.InstancedMesh>(null);

  /* geometry (built once) */
  const geo = useMemo(() => {
    const casePts = [
      [0.8, -0.2],
      [0.95, -0.2],
      [0.99, -0.185],
      [1.0, -0.15],
      [1.0, 0.1],
      [0.985, 0.14],
      [0.8, 0.145],
      [0.8, -0.2],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const bezelPts = [
      [0.815, 0.0],
      [0.815, 0.035],
      [0.84, 0.06],
      [0.97, 0.06],
      [1.0, 0.04],
      [1.012, 0.0],
      [0.815, 0.0],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const R = 6;
    const ang = Math.asin(0.83 / R);
    return {
      caseBody: new THREE.LatheGeometry(casePts, 128),
      bezel: new THREE.LatheGeometry(bezelPts, 128),
      dome: new THREE.SphereGeometry(R, 96, 12, 0, Math.PI * 2, 0, ang),
      domeY: 0.165 - R * Math.cos(ang),
      hour: handGeometry(0.5, 0.1, 0.06, 0.012),
      minute: handGeometry(0.76, 0.12, 0.048, 0.012),
      second: handGeometry(0.82, 0.22, 0.012, 0.008),
      rotor: rotorGeometry(),
      gears: GEARS.map((g) => gearGeometry(g.r, g.t, g.r * 0.2, g.r * 0.12, g.w)),
      top: ribbon(
        [
          new THREE.Vector3(0, 0.92, 0),
          new THREE.Vector3(0, 1.5, -0.05),
          new THREE.Vector3(0, 2.1, -0.24),
          new THREE.Vector3(0, 2.6, -0.62),
          new THREE.Vector3(0, 3.0, -1.15),
        ],
        0.76,
        0.64,
        0.07,
      ),
      bottom: ribbon(
        [
          new THREE.Vector3(0, -0.92, 0),
          new THREE.Vector3(0, -1.5, -0.05),
          new THREE.Vector3(0, -2.1, -0.24),
          new THREE.Vector3(0, -2.6, -0.62),
          new THREE.Vector3(0, -3.0, -1.15),
        ],
        0.76,
        0.64,
        0.07,
      ),
    };
  }, []);

  const textures = useMemo(
    () => ({
      dial: makeDialTexture(dialColor, accentColor),
      top: makeLeatherTexture(strapColor, false),
      bottom: makeLeatherTexture(strapColor, true),
    }),
    [dialColor, accentColor, strapColor],
  );
  useEffect(
    () => () => {
      textures.dial.dispose();
      textures.top.dispose();
      textures.bottom.dispose();
    },
    [textures],
  );

  /* coin-edge knurling on the bezel */
  useEffect(() => {
    const m = knurl.current;
    if (!m) return;
    const d = new THREE.Object3D();
    const n = 132;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      d.position.set(Math.cos(a) * 1.012, Math.sin(a) * 1.012, 0.03);
      d.rotation.set(0, 0, a);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state, delta) => {
    const e = explodeRef?.current ?? 0;
    (Object.keys(refs) as PartName[]).forEach((k) => {
      const g = refs[k].current;
      if (g) g.position.z = PARTS[k].base + e * PARTS[k].mult;
    });

    const now = new Date();
    const ms = now.getMilliseconds() / 1000;
    const sec = now.getSeconds() + ms;
    const min = now.getMinutes() + sec / 60;
    const hr = (now.getHours() % 12) + min / 60;
    if (secRef.current) secRef.current.rotation.z = -(sec / 60) * Math.PI * 2;
    if (minRef.current) minRef.current.rotation.z = -(min / 60) * Math.PI * 2;
    if (hourRef.current) hourRef.current.rotation.z = -(hr / 12) * Math.PI * 2;

    gearRefs.current.forEach((m, i) => {
      if (m) m.rotation.z += delta * GEARS[i].sp;
    });
    if (rotorRef.current)
      rotorRef.current.rotation.z =
        Math.sin(state.clock.elapsedTime * 0.7) * 0.9 + 0.4;
  });

  const metal = (
    <meshStandardMaterial
      color={caseColor}
      metalness={1}
      roughness={0.24}
      envMapIntensity={1.25}
    />
  );
  const metalDark = (
    <meshStandardMaterial
      color={caseColor}
      metalness={1}
      roughness={0.42}
      envMapIntensity={1}
    />
  );

  const baton: ReactNode[] = [];
  for (let i = 0; i < 12; i++) {
    if (i === 3) continue;
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    baton.push(
      <mesh
        key={i}
        position={[Math.sin(a) * 0.66, Math.cos(a) * 0.66, 0.012]}
        rotation={[0, 0, -a]}
      >
        <boxGeometry args={[big ? 0.06 : 0.042, big ? 0.17 : 0.13, 0.022]} />
        <meshStandardMaterial
          color={handColor}
          metalness={1}
          roughness={0.2}
          emissive={accentColor}
          emissiveIntensity={0.08}
        />
      </mesh>,
    );
  }

  return (
    <group>
      {/* ---------------- CASE (mid, lugs, crown, strap) ---------------- */}
      <group ref={refs.case}>
        <group rotation={[Math.PI / 2, 0, 0]}>
          <mesh geometry={geo.caseBody}>
            {metal}
          </mesh>
        </group>
        {/* lugs */}
        {[
          [-1, 1],
          [1, 1],
          [-1, -1],
          [1, -1],
        ].map(([sx, sy], i) => (
          <mesh
            key={i}
            position={[sx * 0.465, sy * 0.9, -0.02]}
            rotation={[(-sy * 0.12) as number, 0, 0]}
          >
            <boxGeometry args={[0.15, 0.4, 0.27]} />
            {metal}
          </mesh>
        ))}
        {/* spring bars */}
        {[0.94, -0.94].map((y) => (
          <mesh key={y} position={[0, y, -0.02]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.03, 0.03, 0.9, 12]} />
            {metalDark}
          </mesh>
        ))}
        {/* crown */}
        <group position={[1.0, 0.0, -0.02]} rotation={[0, 0, -Math.PI / 2]}>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.085, 0.085, 0.14, 24, 1]} />
            {metalDark}
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.09, 20, 1]} />
            {metal}
          </mesh>
        </group>
        {/* straps */}
        <mesh geometry={geo.top}>
          <meshStandardMaterial
            map={textures.top}
            roughness={0.62}
            metalness={0}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh geometry={geo.bottom}>
          <meshStandardMaterial
            map={textures.bottom}
            roughness={0.62}
            metalness={0}
            side={THREE.DoubleSide}
          />
        </mesh>
        {labels && (
          <Label name="case" show={(explodeRef?.current ?? 0) > -1} active={activePart === "case"} />
        )}
      </group>

      {/* ---------------- DIAL ---------------- */}
      <group ref={refs.dial}>
        <mesh position={[0, 0, 0.03]}>
          <circleGeometry args={[0.84, 128]} />
          <meshStandardMaterial
            map={textures.dial}
            roughness={0.62}
            metalness={0.08}
            envMapIntensity={0.3}
          />
        </mesh>
        <group position={[0, 0, 0.035]}>{baton}</group>
        {labels && <Label name="dial" show active={activePart === "dial"} />}
      </group>

      {/* ---------------- HANDS ---------------- */}
      <group ref={refs.hands}>
        <group ref={hourRef} position={[0, 0, 0.068]}>
          <mesh geometry={geo.hour}>
            <meshStandardMaterial color={handColor} metalness={1} roughness={0.18} />
          </mesh>
        </group>
        <group ref={minRef} position={[0, 0, 0.088]}>
          <mesh geometry={geo.minute}>
            <meshStandardMaterial color={handColor} metalness={1} roughness={0.18} />
          </mesh>
        </group>
        <group ref={secRef} position={[0, 0, 0.108]}>
          <mesh geometry={geo.second}>
            <meshStandardMaterial
              color={accentColor}
              metalness={0.9}
              roughness={0.25}
            />
          </mesh>
          <mesh position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.01, 24]} />
            <meshStandardMaterial color={accentColor} metalness={0.9} roughness={0.25} />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.112]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.05, 32]} />
          <meshStandardMaterial color={handColor} metalness={1} roughness={0.15} />
        </mesh>
        {labels && <Label name="hands" show active={activePart === "hands"} />}
      </group>

      {/* ---------------- BEZEL ---------------- */}
      <group ref={refs.bezel}>
        <group position={[0, 0, 0.14]}>
          <group rotation={[Math.PI / 2, 0, 0]}>
            <mesh geometry={geo.bezel}>{metal}</mesh>
          </group>
          <instancedMesh ref={knurl} args={[undefined, undefined, 132]}>
            <boxGeometry args={[0.028, 0.034, 0.06]} />
            {metal}
          </instancedMesh>
        </group>
        {labels && <Label name="bezel" show active={activePart === "bezel"} />}
      </group>

      {/* ---------------- CRYSTAL ---------------- */}
      <group ref={refs.crystal}>
        <group rotation={[Math.PI / 2, 0, 0]}>
          <mesh geometry={geo.dome} position={[0, geo.domeY, 0]}>
            <meshPhysicalMaterial
              color="#ffffff"
              transparent
              opacity={0.16}
              roughness={0.02}
              metalness={0}
              clearcoat={1}
              clearcoatRoughness={0}
              envMapIntensity={2.4}
              depthWrite={false}
            />
          </mesh>
        </group>
        {labels && <Label name="crystal" show active={activePart === "crystal"} />}
      </group>

      {/* ---------------- MOVEMENT ---------------- */}
      <group ref={refs.movement}>
        <mesh position={[0, 0, -0.1]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.8, 0.8, 0.03, 96]} />
          <meshStandardMaterial color="#b9a06a" metalness={1} roughness={0.35} />
        </mesh>
        {GEARS.map((g, i) => (
          <mesh
            key={i}
            ref={(m) => {
              gearRefs.current[i] = m;
            }}
            geometry={geo.gears[i]}
            position={[g.x, g.y, -0.085 + (i % 3) * 0.012]}
          >
            <meshStandardMaterial
              color={i % 2 ? "#d8c188" : "#c4c8ce"}
              metalness={1}
              roughness={0.22}
            />
          </mesh>
        ))}
        {[
          [0.42, 0.18],
          [-0.38, 0.3],
          [-0.2, -0.42],
          [0.28, -0.4],
          [0, 0],
          [0.62, -0.1],
          [-0.55, -0.35],
        ].map(([x, y], i) => (
          <mesh key={i} position={[x, y, -0.06]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.02, 20]} />
            <meshStandardMaterial
              color="#b3202b"
              metalness={0.2}
              roughness={0.15}
              emissive="#5a0810"
              emissiveIntensity={0.6}
            />
          </mesh>
        ))}
        <mesh ref={rotorRef} geometry={geo.rotor} position={[0, 0, -0.045]}>
          <meshStandardMaterial
            color="#d9b56a"
            metalness={1}
            roughness={0.2}
            envMapIntensity={1.4}
          />
        </mesh>
        {labels && <Label name="movement" show active={activePart === "movement"} />}
      </group>

      {/* ---------------- CASEBACK ---------------- */}
      <group ref={refs.caseback}>
        <group position={[0, 0, -0.215]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.9, 0.93, 0.05, 96]} />
            {metalDark}
          </mesh>
          <mesh position={[0, -0.03, 0]}>
            <cylinderGeometry args={[0.7, 0.7, 0.02, 64]} />
            <meshStandardMaterial color="#14120f" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
        {labels && <Label name="caseback" show active={activePart === "caseback"} />}
      </group>
    </group>
  );
}
