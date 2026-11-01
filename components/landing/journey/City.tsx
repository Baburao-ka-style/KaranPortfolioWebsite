"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { journey, LAUNCH, range } from "../timeline";
import { PLAZA, adAtlas, groundTexture, plazaTexture } from "./cityArt";
import { FOG, FOG_COLOR, GROUND, buildRoads, type buildCity } from "./layout";
import {
  adFragment,
  adVertex,
  buildingFragment,
  buildingVertex,
  carFragment,
  carVertex,
  crowdFragment,
  crowdVertex,
  treeFragment,
  treeVertex,
} from "./shaders";
import { glowTexture } from "./textures";

const FOG_COL = new THREE.Color(FOG_COLOR);

// The launch sends a wave of light out across the city's screens
const wakeProgress = (p: number) => range(p, LAUNCH, 0.885) * 1.25;

type Props = { city: ReturnType<typeof buildCity>; atlas: THREE.Texture };

function instanced(count: number) {
  const geometry = new THREE.InstancedBufferGeometry();
  const quad = new THREE.PlaneGeometry(1, 1);
  geometry.index = quad.index;
  geometry.setAttribute("position", quad.getAttribute("position"));
  geometry.setAttribute("uv", quad.getAttribute("uv"));
  geometry.instanceCount = count;
  return geometry;
}

export function City({ city, atlas }: Props) {
  const { buildings, billboards, cars, people, trees, pools } = city;

  const ground = useMemo(() => {
    const roads = buildRoads();
    const base = new THREE.Mesh(new THREE.PlaneGeometry(GROUND, GROUND), new THREE.MeshBasicMaterial({ map: groundTexture(roads) }));
    base.rotation.x = -Math.PI / 2;
    const plaza = new THREE.Mesh(new THREE.PlaneGeometry(PLAZA, PLAZA), new THREE.MeshBasicMaterial({ map: plazaTexture(roads) }));
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.y = 0.02;
    return { base, plaza };
  }, []);

  const towers = useMemo(() => {
    const box = new THREE.BoxGeometry(1, 1, 1);
    box.translate(0, 0.5, 0);
    const info = new Float32Array(buildings.length * 2);
    buildings.forEach((b, i) => info.set([b.seed, 24 + b.seed * 12], i * 2));
    box.setAttribute("aInfo", new THREE.InstancedBufferAttribute(info, 2));
    const material = new THREE.ShaderMaterial({
      vertexShader: buildingVertex,
      fragmentShader: buildingFragment,
      uniforms: {
        uFog: { value: FOG },
        uFogColor: { value: FOG_COL },
        uWall: { value: new THREE.Color("#0b1019") },
        uRoof: { value: new THREE.Color("#141922") },
        uWarm: { value: new THREE.Color("#ffc680") },
        uCool: { value: new THREE.Color("#a4d2ff") },
        uWashA: { value: new THREE.Color("#ff2d9a") },
        uWashB: { value: new THREE.Color("#22c8ff") },
      },
    });
    const mesh = new THREE.InstancedMesh(box, material, buildings.length);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    buildings.forEach((b, i) => {
      m.compose(new THREE.Vector3(b.x, b.base, b.z), q, new THREE.Vector3(b.w, b.h, b.d));
      mesh.setMatrixAt(i, m);
    });
    mesh.frustumCulled = false;
    return mesh;
  }, [buildings]);

  const { screens, glows } = useMemo(() => {
    const { texture: adTexture, cells } = adAtlas();
    const adA = new Float32Array(billboards.length * 4);
    const adB = new Float32Array(billboards.length * 4);
    const info = new Float32Array(billboards.length * 3);
    const sizes = new Float32Array(billboards.length * 2);
    const up = new THREE.Vector3(0, 1, 0);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const v = new THREE.Vector3();
    const s = new THREE.Vector3();

    const geometry = new THREE.PlaneGeometry(1, 1);
    const screenMesh = new THREE.InstancedMesh(
      geometry,
      new THREE.ShaderMaterial({
        vertexShader: adVertex,
        fragmentShader: adFragment,
        uniforms: {
          uAds: { value: adTexture },
          uAtlas: { value: atlas },
          uTime: { value: 0 },
          uWake: { value: 0 },
          uFog: { value: FOG },
          uFogColor: { value: FOG_COL },
          uCode: { value: new THREE.Color("#2f9a58") },
          uCodeBright: { value: new THREE.Color("#a6ffc4") },
        },
      }),
      billboards.length,
    );

    // light spilling onto the wall around each screen, and onto the street below the low ones
    const low = billboards.filter((b) => b.center[1] < 30 && b.w > 6).length;
    const glowMesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
      billboards.length + low + pools.length,
    );
    let g = 0;
    const tint = new THREE.Color();
    const flat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);

    billboards.forEach((b, i) => {
      const list = cells[b.shape];
      const a = list[Math.floor(b.pickA * list.length)];
      const other = list[Math.floor(b.pickB * list.length)];
      adA.set(a.rect, i * 4);
      adB.set(other.rect, i * 4);
      info.set([b.code ? 1 : 0, b.seed, b.wake], i * 3);
      sizes.set([b.w, b.h], i * 2);

      const [nx, nz] = b.normal;
      q.setFromAxisAngle(up, Math.atan2(nx, nz));
      m.compose(v.set(...b.center), q, s.set(b.w, b.h, 1));
      screenMesh.setMatrixAt(i, m);

      tint.copy(a.color);
      if (b.code) tint.set("#2fd070");
      m.compose(v.set(b.center[0] + nx * 0.06, b.center[1], b.center[2] + nz * 0.06), q, s.set(b.w * 2, b.h * 2.3, 1));
      glowMesh.setMatrixAt(g, m);
      glowMesh.setColorAt(g++, tint.clone().multiplyScalar(0.42));

      if (b.center[1] < 30 && b.w > 6) {
        m.compose(v.set(b.center[0] + nx * b.w * 0.6, 0.12, b.center[2] + nz * b.w * 0.6), flat, s.set(b.w * 2.2, b.w * 2.2, 1));
        glowMesh.setMatrixAt(g, m);
        glowMesh.setColorAt(g++, tint.clone().multiplyScalar(0.15));
      }
    });

    const neon = ["#ff2d9a", "#22c8ff", "#ffb020", "#7a4dff", "#22e0a0", "#ff5040"];
    for (const pool of pools) {
      m.compose(v.set(pool.x, 0.1, pool.z), flat, s.set(pool.size, pool.size, 1));
      glowMesh.setMatrixAt(g, m);
      glowMesh.setColorAt(g++, tint.set(neon[Math.floor(pool.pick * neon.length)]).multiplyScalar(0.085).clone());
    }

    geometry.setAttribute("aAdA", new THREE.InstancedBufferAttribute(adA, 4));
    geometry.setAttribute("aAdB", new THREE.InstancedBufferAttribute(adB, 4));
    geometry.setAttribute("aInfo", new THREE.InstancedBufferAttribute(info, 3));
    geometry.setAttribute("aSize", new THREE.InstancedBufferAttribute(sizes, 2));
    screenMesh.frustumCulled = false;
    glowMesh.frustumCulled = false;
    return { screens: screenMesh, glows: glowMesh };
  }, [billboards, pools, atlas]);

  const traffic = useMemo(() => {
    const geometry = instanced(cars.length);
    const start = new Float32Array(cars.length * 4);
    const drive = new Float32Array(cars.length * 4);
    cars.forEach((c, i) => {
      start.set([c.x, c.z, c.dx, c.dz], i * 4);
      drive.set([c.len, c.speed, c.seed, c.tone], i * 4);
    });
    geometry.setAttribute("aStart", new THREE.InstancedBufferAttribute(start, 4));
    geometry.setAttribute("aDrive", new THREE.InstancedBufferAttribute(drive, 4));
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.ShaderMaterial({
        vertexShader: carVertex,
        fragmentShader: carFragment,
        uniforms: { uTime: { value: 0 }, uFog: { value: FOG }, uFogColor: { value: FOG_COL } },
        side: THREE.DoubleSide,
      }),
    );
    mesh.frustumCulled = false;
    return mesh;
  }, [cars]);

  const crowd = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const path = new Float32Array(people.length * 4);
    const info = new Float32Array(people.length * 3);
    people.forEach((p, i) => {
      path.set([...p.a, ...p.b], i * 4);
      info.set([p.phase, p.speed, p.tone], i * 3);
    });
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(people.length * 3), 3));
    geometry.setAttribute("aPath", new THREE.BufferAttribute(path, 4));
    geometry.setAttribute("aInfo", new THREE.BufferAttribute(info, 3));
    const points = new THREE.Points(
      geometry,
      new THREE.ShaderMaterial({
        vertexShader: crowdVertex,
        fragmentShader: crowdFragment,
        uniforms: { uTime: { value: 0 }, uScale: { value: 400 }, uFog: { value: FOG }, uFogColor: { value: FOG_COL } },
      }),
    );
    points.frustumCulled = false;
    return points;
  }, [people]);

  const canopy = useMemo(() => {
    const ball = new THREE.IcosahedronGeometry(1, 2);
    ball.setAttribute("aTone", new THREE.InstancedBufferAttribute(new Float32Array(trees.map((t) => t.tone)), 1));
    const mesh = new THREE.InstancedMesh(
      ball,
      new THREE.ShaderMaterial({
        vertexShader: treeVertex,
        fragmentShader: treeFragment,
        uniforms: { uFog: { value: FOG }, uFogColor: { value: FOG_COL } },
      }),
      trees.length,
    );
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    trees.forEach((t, i) => {
      m.compose(new THREE.Vector3(t.x, t.size * 1.4, t.z), q, new THREE.Vector3(t.size, t.size * 0.9, t.size));
      mesh.setMatrixAt(i, m);
    });
    mesh.frustumCulled = false;
    return mesh;
  }, [trees]);

  useEffect(() => {
    const parts: (THREE.Mesh | THREE.Points)[] = [ground.base, ground.plaza, towers, screens, glows, traffic, crowd, canopy];
    return () => {
      for (const part of parts) {
        part.geometry.dispose();
        const mat = part.material as THREE.Material & { map?: THREE.Texture; uniforms?: Record<string, { value: unknown }> };
        mat.map?.dispose();
        (mat.uniforms?.uAds?.value as THREE.Texture | undefined)?.dispose();
        mat.dispose();
      }
    };
  }, [ground, towers, screens, glows, traffic, crowd, canopy]);

  const adsRef = useRef<THREE.InstancedMesh>(null);
  const carsRef = useRef<THREE.Mesh>(null);
  const crowdRef = useRef<THREE.Points>(null);

  useFrame(({ clock, size, viewport, camera }) => {
    const t = clock.elapsedTime;
    const ad = (adsRef.current?.material as THREE.ShaderMaterial | undefined)?.uniforms;
    if (ad) {
      ad.uTime.value = t;
      ad.uWake.value = wakeProgress(journey.progress);
    }
    const car = (carsRef.current?.material as THREE.ShaderMaterial | undefined)?.uniforms;
    if (car) car.uTime.value = t;
    const walkers = (crowdRef.current?.material as THREE.ShaderMaterial | undefined)?.uniforms;
    if (walkers) {
      walkers.uTime.value = t;
      // how big a person's dot is on screen depends on the viewport and camera
      walkers.uScale.value = (size.height * viewport.dpr) / (2 * Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov / 2)));
    }
  });

  return (
    <group>
      <primitive object={ground.base} />
      <primitive object={ground.plaza} />
      <primitive object={towers} />
      <primitive object={canopy} />
      <primitive ref={carsRef} object={traffic} />
      <primitive ref={crowdRef} object={crowd} />
      <primitive ref={adsRef} object={screens} />
      <primitive object={glows} />
    </group>
  );
}
