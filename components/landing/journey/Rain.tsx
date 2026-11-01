"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { LAUNCH, journey, range, sinceReady } from "../timeline";
import { FOG, type Column } from "./layout";
import { rainFragment, rainVertex } from "./shaders";

type Props = {
  columns: Column[];
  atlas: THREE.Texture;
  // how bright the columns are across the journey (p) and since the scene appeared (t, in seconds)
  intensity: (p: number, t: number) => number;
};

// One instanced quad per glyph; the shader moves the bright head down each column.
export function Rain({ columns, atlas, intensity }: Props) {
  const mesh = useMemo(() => {
    const total = columns.reduce((n, c) => n + c.count, 0);
    const geometry = new THREE.InstancedBufferGeometry();
    const quad = new THREE.PlaneGeometry(1, 1);
    geometry.index = quad.index;
    geometry.setAttribute("position", quad.getAttribute("position"));
    geometry.setAttribute("uv", quad.getAttribute("uv"));

    const col = new Float32Array(total * 4);
    const data = new Float32Array(total * 4);
    const period = new Float32Array(total);
    let i = 0;
    for (const c of columns) {
      for (let k = 0; k < c.count; k++, i++) {
        col.set([c.x, c.z, c.top, c.spacing], i * 4);
        data.set([k, c.seed, c.speed, c.size], i * 4);
        period[i] = c.count + 18;
      }
    }
    geometry.setAttribute("aCol", new THREE.InstancedBufferAttribute(col, 4));
    geometry.setAttribute("aData", new THREE.InstancedBufferAttribute(data, 4));
    geometry.setAttribute("aPeriod", new THREE.InstancedBufferAttribute(period, 1));
    geometry.instanceCount = total;

    const material = new THREE.ShaderMaterial({
      vertexShader: rainVertex,
      fragmentShader: rainFragment,
      uniforms: {
        uAtlas: { value: atlas },
        uTime: { value: 0 },
        uFog: { value: FOG },
        uIntensity: { value: 1 },
        uColor: { value: new THREE.Color("#3fbf6a") },
        uHead: { value: new THREE.Color("#d8ffe4") },
      },
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    const m = new THREE.Mesh(geometry, material);
    m.frustumCulled = false;
    return m;
  }, [columns, atlas]);

  useEffect(
    () => () => {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    },
    [mesh],
  );

  useFrame(({ clock }) => {
    const u = (mesh.material as THREE.ShaderMaterial).uniforms;
    const value = intensity(journey.progress, sinceReady(clock.elapsedTime));
    u.uTime.value = clock.elapsedTime;
    u.uIntensity.value = value;
    mesh.visible = value > 0.001;
  });

  return <primitive object={mesh} />;
}

// Dim at the very start so the eye goes to the code leaking from the name, full once the dive begins
export const cloudIntensity = (p: number) => Math.min(0.4 + range(p, 0.02, 0.1) * 0.75, 1.15 - range(p, 0.3, 0.42) * 0.8);
export const fallIntensity = (p: number) => 0.7 + range(p, LAUNCH, 0.86) * 0.6;
