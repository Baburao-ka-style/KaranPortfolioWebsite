"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Tier } from "@/lib/quality";
import { journey } from "../timeline";
import { BootName } from "./BootName";
import { CameraRig } from "./CameraRig";
import { City } from "./City";
import { HeroTower } from "./HeroTower";
import { BOOT_CAMERA_Z, BOOT_Y, FOG, FOG_COLOR, buildCity, buildClouds } from "./layout";
import { Rain, cloudIntensity, fallIntensity } from "./Rain";
import { glyphAtlas } from "./textures";

type Props = { tier: Tier; active: boolean; onReady: () => void };

const DETAIL = {
  high: { clouds: 420, leaks: 0.62, city: { adShare: 1, cars: 1, people: 2600 } },
  medium: { clouds: 240, leaks: 0.5, city: { adShare: 0.85, cars: 0.7, people: 1500 } },
  low: { clouds: 150, leaks: 0.4, city: { adShare: 0.7, cars: 0.45, people: 800 } },
} as const;

function Scene({ tier, onReady }: { tier: Tier; onReady: () => void }) {
  const detail = DETAIL[tier];
  const city = useMemo(() => buildCity(detail.city), [detail.city]);
  const clouds = useMemo(() => buildClouds(detail.clouds), [detail.clouds]);
  const atlas = useMemo(() => glyphAtlas(), []);
  useEffect(() => () => atlas.dispose(), [atlas]);

  // the first frame compiles the shaders; after it, start the opening and tell the page
  const frames = useRef(0);
  useFrame(({ clock }) => {
    frames.current++;
    if (frames.current < 2) return;
    if (journey.readyAt < 0) journey.readyAt = clock.elapsedTime;
    if (frames.current === 2) onReady();
  });

  return (
    <>
      <color attach="background" args={[FOG_COLOR]} />
      <fogExp2 attach="fog" args={[FOG_COLOR, FOG]} />
      <CameraRig />
      <BootName atlas={atlas} leakShare={detail.leaks} />
      <Rain columns={clouds} atlas={atlas} intensity={cloudIntensity} />
      <Rain columns={city.falls} atlas={atlas} intensity={fallIntensity} />
      <City city={city} atlas={atlas} />
      <HeroTower atlas={atlas} />
    </>
  );
}

export default function JourneyCanvas({ tier, active, onReady }: Props) {
  // canvas text needs the page fonts to be loaded first
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => alive && setFontsReady(true));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <Canvas
      flat
      dpr={tier === "high" ? [1, 1.5] : [1, 1.25]}
      gl={{ antialias: tier === "high", powerPreference: "high-performance", alpha: false }}
      camera={{ fov: 50, near: 0.1, far: 900, position: [0, BOOT_Y, BOOT_CAMERA_Z] }}
      frameloop={active ? "always" : "never"}
      style={{ touchAction: "pan-y" }}
    >
      {fontsReady && <Scene tier={tier} onReady={onReady} />}
    </Canvas>
  );
}
