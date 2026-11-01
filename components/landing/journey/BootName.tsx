"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { NAME_RAISE, NAME_TALL, NAME_WIDE, nameLayout, nameSpan } from "../name";
import { journey, range, sinceReady } from "../timeline";
import { BOOT_CAMERA_Z, BOOT_Y, buildLeaks } from "./layout";
import { Rain } from "./Rain";
import { buildScreenVertex, nameFragment } from "./shaders";
import { glowTexture, nameMask } from "./textures";

// Runs a little past 1 so the flash on the last characters to lock can finish
const DECODE_END = 1.12;
const decodeProgress = (p: number, t: number) => Math.max(Math.min(DECODE_END, (t - 0.25) / 1.9), range(p, 0, 0.05) * DECODE_END);

// The streams start once the letters above them have mostly settled, and fade as the camera dives past
const leakIntensity = (p: number, t: number) => Math.max(range(t, 1, 2.4), range(p, 0, 0.03)) * (1 - range(p, 0.2, 0.3)) * 1.1;

// The name the journey opens on, written in code characters, with code leaking from its letters.
export function BootName({ atlas, leakShare }: { atlas: THREE.Texture; leakShare: number }) {
  const { size, camera } = useThree();
  const aspect = Math.round((size.width / size.height) * 100) / 100;
  const fov = (camera as THREE.PerspectiveCamera).fov;

  const field = useMemo(() => {
    const portrait = aspect < 1;
    const visibleH = 2 * BOOT_CAMERA_Z * Math.tan(THREE.MathUtils.degToRad(fov / 2));
    const layout = nameLayout(portrait ? NAME_TALL : NAME_WIDE);
    const w = visibleH * aspect * nameSpan(portrait);
    const h = (w * layout.height) / layout.width;
    const centerY = BOOT_Y + visibleH * NAME_RAISE;
    const cols = portrait ? 56 : 126;
    const grid: [number, number] = [cols, Math.round((cols * layout.height) / layout.width)];
    const mask = nameMask(layout.d, layout.width, layout.height);
    return {
      w,
      h,
      centerY,
      mask: mask.texture,
      glow: glowTexture(),
      columns: buildLeaks(mask.pixels, grid, { w, h, centerY }, leakShare),
      material: new THREE.ShaderMaterial({
        vertexShader: buildScreenVertex,
        fragmentShader: nameFragment,
        uniforms: {
          uAtlas: { value: atlas },
          uMask: { value: mask.texture },
          uGrid: { value: new THREE.Vector2(...grid) },
          uTime: { value: 0 },
          uDecode: { value: 0 },
          uColor: { value: new THREE.Color("#3f9a5c") },
          uBright: { value: new THREE.Color("#b6ffc9") },
        },
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    };
  }, [aspect, fov, atlas, leakShare]);

  useEffect(
    () => () => {
      field.mask.dispose();
      field.glow.dispose();
      field.material.dispose();
    },
    [field],
  );

  const text = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    const decode = decodeProgress(journey.progress, sinceReady(clock.elapsedTime));
    const u = (text.current?.material as THREE.ShaderMaterial | undefined)?.uniforms;
    if (u) {
      u.uTime.value = clock.elapsedTime;
      u.uDecode.value = decode;
    }
    if (glow.current) glow.current.opacity = Math.min(decode, 1) * 0.16;
  });

  return (
    <>
      <mesh position={[0, field.centerY, -0.05]} scale={[field.w * 1.3, field.h * 4, 1]}>
        <planeGeometry />
        <meshBasicMaterial ref={glow} map={field.glow} color="#7cf29a" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh ref={text} position={[0, field.centerY, 0]} material={field.material}>
        <planeGeometry args={[field.w, field.h]} />
      </mesh>
      <Rain columns={field.columns} atlas={atlas} intensity={leakIntensity} />
    </>
  );
}
