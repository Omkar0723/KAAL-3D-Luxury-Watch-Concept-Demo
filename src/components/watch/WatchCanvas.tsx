"use client";

import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Suspense, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  frameloop?: "always" | "never" | "demand";
  cameraZ?: number;
  fov?: number;
  shadow?: boolean;
  className?: string;
};

export default function WatchCanvas({
  children,
  frameloop = "always",
  cameraZ = 8,
  fov = 30,
  shadow = false,
  className,
}: Props) {
  return (
    <Canvas
      className={className}
      dpr={[1, 2]}
      frameloop={frameloop}
      camera={{ position: [0, 0, cameraZ], fov, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 6]} intensity={1.6} color="#fff1d6" />
      <directionalLight position={[-4, -2, 3]} intensity={0.6} color="#8fa6c9" />
      <pointLight position={[0, 0, 3]} intensity={6} distance={9} color="#ffe6bd" />
      <Suspense fallback={null}>
        {/* Studio reflections built from light panels: no external HDR needed */}
        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#0b0a09"]} />
          <Lightformer form="rect" intensity={7} position={[0, 5, 2]} scale={[9, 2.5, 1]} rotation-x={Math.PI / 2.4} />
          <Lightformer form="rect" intensity={4.5} position={[-6, 0.5, 1]} scale={[1.6, 7, 1]} rotation-y={Math.PI / 2.4} />
          <Lightformer form="rect" intensity={4} position={[6, -0.5, 2]} scale={[1.6, 7, 1]} rotation-y={-Math.PI / 2.4} />
          <Lightformer form="ring" color="#ffd9a0" intensity={3} position={[0, 0, 6]} scale={4} />
          <Lightformer form="rect" intensity={2} position={[0, -5, 1]} scale={[8, 1.5, 1]} rotation-x={-Math.PI / 2.4} color="#9db4d9" />
          <Lightformer form="circle" intensity={2.5} position={[-3, 3, -4]} scale={3} />
        </Environment>
        {children}
        {shadow && (
          <ContactShadows
            position={[0, -3.1, 0]}
            opacity={0.5}
            scale={12}
            blur={2.6}
            far={5}
          />
        )}
      </Suspense>
    </Canvas>
  );
}
