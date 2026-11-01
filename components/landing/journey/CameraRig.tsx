"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { easing } from "maath";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { journey, range } from "../timeline";
import { BILLBOARD, BOOT_CAMERA_Z, BOOT_Y, TALL_SCREEN } from "./layout";

type Key = { p: number; pos: [number, number, number]; look: [number, number, number] };

const SCREEN_Y = BILLBOARD.y;

// One continuous camera move, keyed to scroll position: down through the code, over the crossing,
// up to the dark billboard, back out to see the city react, then straight into the screen.
const KEYS: Key[] = [
  { p: 0, pos: [0, BOOT_Y, BOOT_CAMERA_Z], look: [0, BOOT_Y, 0] },
  { p: 0.08, pos: [0, BOOT_Y - 0.6, BOOT_CAMERA_Z + 2], look: [0, BOOT_Y - 4, 0] },
  { p: 0.17, pos: [4, 108, 28], look: [0, 70, 0] },
  { p: 0.27, pos: [18, 106, 78], look: [0, 10, -2] },
  { p: 0.36, pos: [30, 88, 74], look: [0, 4, -10] },
  { p: 0.45, pos: [8, 66, 52], look: [0, 0, 2] },
  { p: 0.56, pos: [6, 30, 20], look: [BILLBOARD.x + 2, SCREEN_Y, BILLBOARD.z] },
  { p: 0.69, pos: [0, 31, 6], look: [BILLBOARD.x + 1, SCREEN_Y, BILLBOARD.z] },
  { p: 0.8, pos: [8, 28, 14], look: [2, SCREEN_Y - 2, BILLBOARD.z] },
  { p: 0.885, pos: [30, 44, 52], look: [2, 22, -16] },
  { p: 0.94, pos: [BILLBOARD.x, SCREEN_Y, BILLBOARD.z + 18], look: [BILLBOARD.x, SCREEN_Y, BILLBOARD.z] },
  // the last two keys sit where the screen exactly covers the view, so it holds there while the page fades in
  { p: 0.968, pos: [BILLBOARD.x, SCREEN_Y, BILLBOARD.z + 15], look: [BILLBOARD.x, SCREEN_Y, BILLBOARD.z] },
  { p: 1, pos: [BILLBOARD.x, SCREEN_Y, BILLBOARD.z + 15], look: [BILLBOARD.x, SCREEN_Y, BILLBOARD.z] },
];

export function CameraRig() {
  const { camera, size } = useThree();
  const aspect = size.width / size.height;

  const curves = useMemo(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    // distance at which the billboard fills the whole viewport
    const cover = Math.min(BILLBOARD.h / (2 * tan), BILLBOARD.w / (2 * tan * aspect)) * 0.96;
    // narrow screens need the camera further back: a little over the city, and for the tower far
    // enough to fit both screens, aimed straight at the middle of them
    const portrait = aspect < 1;
    const cityPull = portrait ? Math.min(1.35, 0.6 / aspect) : 1;
    const towerPull = portrait ? Math.min(2.5, 1.1 / aspect) : 1;
    const middle = (BILLBOARD.x - BILLBOARD.w / 2 + TALL_SCREEN.x + TALL_SCREEN.w / 2) / 2;
    const atTower = (i: number) => i >= 6 && i < KEYS.length - 3;
    const looks = KEYS.map((k, i) => {
      const look = new THREE.Vector3(...k.look);
      if (portrait && atTower(i)) look.x = middle;
      return look;
    });
    const pos = KEYS.map((k, i) => {
      const v = new THREE.Vector3(...k.pos);
      if (i >= KEYS.length - 2) {
        v.z = BILLBOARD.z + 0.04 + cover;
      } else if (i > 1 && i < KEYS.length - 3) {
        const offset = v.sub(new THREE.Vector3(...k.look));
        if (portrait && atTower(i)) offset.x *= 0.25;
        v.copy(offset.multiplyScalar(atTower(i) ? towerPull : cityPull)).add(looks[i]);
      }
      return v;
    });
    return {
      pos: new THREE.CatmullRomCurve3(pos, false, "centripetal"),
      look: new THREE.CatmullRomCurve3(looks, false, "centripetal"),
    };
  }, [camera, aspect]);

  const state = useRef({ pos: new THREE.Vector3(...KEYS[0].pos), look: new THREE.Vector3(...KEYS[0].look), started: false });
  const scratch = useRef({ pos: new THREE.Vector3(), look: new THREE.Vector3(), right: new THREE.Vector3() });
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame((_, delta) => {
    const target = scratch.current;
    const p = journey.progress;
    // map progress onto the curve's evenly spaced keys
    let i = 0;
    while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
    const local = THREE.MathUtils.clamp((p - KEYS[i].p) / (KEYS[i + 1].p - KEYS[i].p), 0, 1);
    const eased = local * local * (3 - 2 * local);
    const u = (i + eased) / (KEYS.length - 1);
    curves.pos.getPoint(u, target.pos);
    curves.look.getPoint(u, target.look);

    // a little look-around with the pointer, fading out for the hand-off
    const sway = 1 - range(p, 0.9, 0.98);
    target.right.setFromMatrixColumn(camera.matrixWorld, 0);
    target.pos.addScaledVector(target.right, pointer.current.x * 0.8 * sway);
    target.pos.y -= pointer.current.y * 0.5 * sway;

    const s = state.current;
    if (!s.started) {
      s.pos.copy(target.pos);
      s.look.copy(target.look);
      s.started = true;
    }
    const dt = Math.min(delta, 0.05);
    easing.damp3(s.pos, target.pos, 0.22, dt);
    easing.damp3(s.look, target.look, 0.22, dt);
    camera.position.copy(s.pos);
    camera.lookAt(s.look);
  });

  return null;
}
