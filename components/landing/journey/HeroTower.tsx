"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { journey, LAUNCH, range } from "../timeline";
import { BILLBOARD, TALL_SCREEN, pagePaths } from "./layout";
import { buildScreenFragment, buildScreenVertex, ribbonFragment, ribbonVertex } from "./shaders";
import { glowTexture, heroTexture, labelTexture, siteTexture, wireTexture } from "./textures";

const PHOSPHOR = new THREE.Color("#7cf29a");
const PHOSPHOR_DIM = new THREE.Color("#3f9a5c");

function screenMaterial(atlas: THREE.Texture, site: THREE.Texture, wire: THREE.Texture, hero: THREE.Texture, grid: [number, number]) {
  return new THREE.ShaderMaterial({
    vertexShader: buildScreenVertex,
    fragmentShader: buildScreenFragment,
    uniforms: {
      uAtlas: { value: atlas },
      uSite: { value: site },
      uWire: { value: wire },
      uHero: { value: hero },
      uGrid: { value: new THREE.Vector2(...grid) },
      uTime: { value: 0 },
      uOn: { value: 0 },
      uWireAmt: { value: 0 },
      uRain: { value: 0 },
      uReveal: { value: 0 },
      uHeroAmt: { value: 0 },
      uFlash: { value: 0 },
      uColor: { value: PHOSPHOR_DIM },
      uBright: { value: PHOSPHOR },
    },
  });
}

// Ribbon geometry along a polyline on the ground, with distance along it in 0..1
function ribbon(points: [number, number][], width: number) {
  const pos: number[] = [];
  const dist: number[] = [];
  const side: number[] = [];
  const idx: number[] = [];
  let total = 0;
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    lengths.push(total);
  }
  points.forEach(([x, z], i) => {
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const dx = next[0] - prev[0];
    const dz = next[1] - prev[1];
    const len = Math.hypot(dx, dz) || 1;
    const nx = (-dz / len) * width;
    const nz = (dx / len) * width;
    pos.push(x + nx, 0.09, z + nz, x - nx, 0.09, z - nz);
    dist.push(lengths[i] / total, lengths[i] / total);
    side.push(1, -1);
    if (i > 0) {
      const a = (i - 1) * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aDist", new THREE.Float32BufferAttribute(dist, 1));
  g.setAttribute("aSide", new THREE.Float32BufferAttribute(side, 1));
  g.setIndex(idx);
  return g;
}

// A thin neon frame around a screen, drawn as four bars
function Frame({ x, y, z, w, h, material }: { x: number; y: number; z: number; w: number; h: number; material: THREE.Material }) {
  const t = 0.16;
  const bars: [number, number, number, number][] = [
    [0, h / 2 + t / 2, w + t * 2, t],
    [0, -h / 2 - t / 2, w + t * 2, t],
    [-w / 2 - t / 2, 0, t, h],
    [w / 2 + t / 2, 0, t, h],
  ];
  return (
    <group position={[x, y, z]}>
      {bars.map(([bx, by, bw, bh]) => (
        <mesh key={`${bx}-${by}`} position={[bx, by, 0]} material={material}>
          <planeGeometry args={[bw, bh]} />
        </mesh>
      ))}
    </group>
  );
}

// The story of a client site, told on one dark billboard in the middle of all the lit ones:
// routes across the city (discovery), a wireframe (design), code that turns into the site (build),
// a flash across the city (launch). Then the camera flies into the screen.
export function HeroTower({ atlas }: { atlas: THREE.Texture }) {
  const tex = useMemo(
    () => ({
      siteD: siteTexture("desktop"),
      siteM: siteTexture("mobile"),
      wireD: wireTexture("desktop"),
      wireM: wireTexture("mobile"),
      hero: heroTexture(),
      glow: glowTexture(),
      labels: pagePaths.map((p) => labelTexture(p.label)),
    }),
    [],
  );

  const mainMat = useMemo(() => screenMaterial(atlas, tex.siteD, tex.wireD, tex.hero, [64, 40]), [atlas, tex]);
  const tallMat = useMemo(() => screenMaterial(atlas, tex.siteM, tex.wireM, tex.siteM, [18, 38]), [atlas, tex]);
  const frameMat = useMemo(() => new THREE.MeshBasicMaterial({ color: PHOSPHOR, transparent: true, opacity: 0.4, side: THREE.DoubleSide }), []);

  const ribbons = useMemo(
    () =>
      pagePaths.map((path) => ({
        geometry: ribbon(path.points, 0.34),
        material: new THREE.ShaderMaterial({
          vertexShader: ribbonVertex,
          fragmentShader: ribbonFragment,
          uniforms: { uProgress: { value: 0 }, uTime: { value: 0 }, uColor: { value: PHOSPHOR }, uBright: { value: new THREE.Color("#d8ffe4") } },
          blending: THREE.AdditiveBlending,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
        end: path.points[path.points.length - 1],
      })),
    [],
  );

  useEffect(
    () => () => {
      Object.values(tex).flat().forEach((t) => t.dispose());
      mainMat.dispose();
      tallMat.dispose();
      frameMat.dispose();
      ribbons.forEach((r) => {
        r.geometry.dispose();
        r.material.dispose();
      });
    },
    [tex, mainMat, tallMat, frameMat, ribbons],
  );

  const main = useRef<THREE.Mesh>(null);
  const tall = useRef<THREE.Mesh>(null);
  const frame = useRef<THREE.Group>(null);
  const screenGlow = useRef<THREE.MeshBasicMaterial>(null);
  const labels = useRef<(THREE.Mesh | null)[]>([]);
  const pads = useRef<(THREE.MeshBasicMaterial | null)[]>([]);

  useFrame(({ clock, camera }) => {
    const p = journey.progress;
    const t = clock.elapsedTime;

    // Discovery: a route draws out along the streets for each page, a little after the last
    ribbons.forEach((r, i) => {
      const d = range(p, 0.375 + i * 0.012, 0.455 + i * 0.012);
      r.material.uniforms.uProgress.value = d;
      r.material.uniforms.uTime.value = t;
      const reached = range(d, 0.92, 1);
      const label = labels.current[i];
      if (label) {
        (label.material as THREE.MeshBasicMaterial).opacity = reached * (1 - range(p, 0.53, 0.58));
        label.quaternion.copy(camera.quaternion);
      }
      const pad = pads.current[i];
      if (pad) pad.opacity = reached * (1 - range(p, 0.53, 0.58));
    });

    // Launch: the screens flash, then stay lit
    const flash = range(p, LAUNCH - 0.002, LAUNCH + 0.002) * (1 - range(p, LAUNCH + 0.004, LAUNCH + 0.03));
    const lit = range(p, 0.66, LAUNCH + 0.01);
    if (screenGlow.current) screenGlow.current.opacity = 0.05 + lit * 0.5 + flash * 0.4;

    // The dark screen's frame pulses to draw the eye once the city is in view
    const frameMaterial = frame.current?.children[0]?.children[0] as THREE.Mesh | undefined;
    if (frameMaterial) {
      (frameMaterial.material as THREE.MeshBasicMaterial).opacity = range(p, 0.28, 0.38) * (0.5 + 0.35 * Math.sin(t * 3) * (1 - lit)) + lit * 0.5;
    }

    for (const [mesh, isMain] of [
      [main.current, true],
      [tall.current, false],
    ] as const) {
      const u = (mesh?.material as THREE.ShaderMaterial | undefined)?.uniforms;
      if (!u) continue;
      u.uTime.value = t;
      u.uOn.value = range(p, 0.5, 0.53);
      u.uWireAmt.value = range(p, 0.525, 0.61);
      u.uRain.value = range(p, 0.62, 0.655);
      u.uReveal.value = range(p, 0.66, 0.735);
      u.uFlash.value = flash;
      u.uHeroAmt.value = isMain ? range(p, 0.9, 0.95) : 0;
    }
  });

  return (
    <group>
      {/* the page routes, their end rings and labels */}
      {ribbons.map((r, i) => (
        <group key={pagePaths[i].label}>
          <mesh geometry={r.geometry} material={r.material} />
          <mesh rotation-x={-Math.PI / 2} position={[r.end[0], 0.1, r.end[1]]}>
            <ringGeometry args={[0.8, 1.25, 28]} />
            <meshBasicMaterial
              ref={(m) => {
                pads.current[i] = m;
              }}
              color={PHOSPHOR}
              transparent
              opacity={0}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh
            position={[r.end[0], 4.5, r.end[1]]}
            scale={[12, 3, 1]}
            ref={(mesh) => {
              labels.current[i] = mesh;
            }}
          >
            <planeGeometry />
            <meshBasicMaterial map={tex.labels[i]} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
          </mesh>
        </group>
      ))}

      {/* light from the two screens, on the tower and the square below */}
      <mesh position={[BILLBOARD.x + 3, BILLBOARD.y, BILLBOARD.z + 0.02]} scale={[52, 36, 1]}>
        <planeGeometry />
        <meshBasicMaterial ref={screenGlow} map={tex.glow} color="#ffe2c4" transparent opacity={0.05} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </mesh>

      <group ref={frame}>
        <Frame x={BILLBOARD.x} y={BILLBOARD.y} z={BILLBOARD.z + 0.05} w={BILLBOARD.w} h={BILLBOARD.h} material={frameMat} />
        <Frame x={TALL_SCREEN.x} y={TALL_SCREEN.y} z={TALL_SCREEN.z + 0.05} w={TALL_SCREEN.w} h={TALL_SCREEN.h} material={frameMat} />
      </group>
      <mesh ref={main} position={[BILLBOARD.x, BILLBOARD.y, BILLBOARD.z + 0.04]} material={mainMat}>
        <planeGeometry args={[BILLBOARD.w, BILLBOARD.h]} />
      </mesh>
      <mesh ref={tall} position={[TALL_SCREEN.x, TALL_SCREEN.y, TALL_SCREEN.z + 0.04]} material={tallMat}>
        <planeGeometry args={[TALL_SCREEN.w, TALL_SCREEN.h]} />
      </mesh>
    </group>
  );
}
