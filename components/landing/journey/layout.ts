import { lerp, rng } from "./random";

// Where everything in the city sits. Units are roughly metres / 2: a street is 6 wide, a tower 40 tall.
// The scramble crossing is at the origin, and the camera mostly looks at it from the south-east.

export const FOG = 0.0062;
export const FOG_COLOR = "#05080d";
export const BOOT_Y = 120;
export const BOOT_CAMERA_Z = 7.4;

const CITY_HALF = 256;
export const GROUND = CITY_HALF * 2;

// The Times-Square-style tower at the head of the crossing
export const TOWER = { x: 0.25, z: -27, w: 33, d: 22, h: 46 };
const TOWER_FRONT = TOWER.z + TOWER.d / 2;

// The screen the visitor flies into, and the tall screen beside it that shows the phone layout
export const BILLBOARD = { x: -3, y: 33, z: TOWER_FRONT + 0.2, w: 24, h: 15 };
export const TALL_SCREEN = { x: 12.75, y: 33, z: TOWER_FRONT + 0.2, w: 6.6, h: 14.1 };

export type Road = { x0: number; z0: number; x1: number; z1: number; half: number };
export type Building = { x: number; z: number; w: number; d: number; h: number; base: number; seed: number };
export type AdShape = "wide" | "tall" | "square";
export type Billboard = {
  center: [number, number, number];
  normal: [number, number];
  w: number;
  h: number;
  shape: AdShape;
  pickA: number;
  pickB: number;
  code: boolean;
  seed: number;
  wake: number;
};
export type Car = { x: number; z: number; dx: number; dz: number; len: number; speed: number; seed: number; tone: number };
export type Person = { a: [number, number]; b: [number, number]; phase: number; speed: number; tone: number };
export type Tree = { x: number; z: number; size: number; tone: number };
export type Column = { x: number; z: number; top: number; count: number; spacing: number; size: number; speed: number; seed: number };

export type CityDetail = { adShare: number; cars: number; people: number };

const XS = [-244, -212, -180, -150, -120, -92, -66, -42, -20, 0, 20, 42, 66, 92, 120, 150, 180, 212, 244];
const ZS = [-244, -212, -180, -150, -120, -92, -66, -42, 0, 26, 52, 78, 104, 132, 160, 188, 216, 244];
const SIDEWALK = 2;
const CORE = 125;

const halfWidth = (v: number) => (v === 0 ? 7 : 3);

export function buildRoads() {
  const roads: Road[] = [];
  for (const x of XS) {
    if (x === 0) continue;
    roads.push({ x0: x, z0: -CITY_HALF, x1: x, z1: CITY_HALF, half: halfWidth(x) });
  }
  for (const z of ZS) roads.push({ x0: -CITY_HALF, z0: z, x1: CITY_HALF, z1: z, half: halfWidth(z) });
  // the main road comes up from the south and stops at the plaza in front of the tower
  roads.push({ x0: 0, z0: -12, x1: 0, z1: CITY_HALF, half: 7 });
  return roads;
}

// The camera's low passes, kept clear of tall buildings: x, z and the camera's height there
const CORRIDOR: [number, number, number][] = [
  [30, 74, 88],
  [8, 52, 66],
  [6, 20, 30],
  [0, 6, 31],
  [8, 14, 28],
  [30, 52, 44],
];

function heightCap(x: number, z: number) {
  let cap = Infinity;
  for (let i = 1; i < CORRIDOR.length; i++) {
    const [ax, az, ay] = CORRIDOR[i - 1];
    const [bx, bz, by] = CORRIDOR[i];
    const dx = bx - ax;
    const dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    if (Math.hypot(x - (ax + dx * t), z - (az + dz * t)) < 18) cap = Math.min(cap, lerp(ay, by, t) - 8);
  }
  return cap;
}

function splitLots(x0: number, x1: number, z0: number, z1: number, r: () => number, out: [number, number, number, number][], size: number) {
  const w = x1 - x0;
  const d = z1 - z0;
  if (w > size && w >= d) {
    const m = lerp(x0 + w * 0.38, x0 + w * 0.62, r());
    splitLots(x0, m, z0, z1, r, out, size);
    splitLots(m, x1, z0, z1, r, out, size);
  } else if (d > size) {
    const m = lerp(z0 + d * 0.38, z0 + d * 0.62, r());
    splitLots(x0, x1, z0, m, r, out, size);
    splitLots(x0, x1, m, z1, r, out, size);
  } else {
    out.push([x0, x1, z0, z1]);
  }
}

export function buildCity(detail: CityDetail) {
  const r = rng(20261101);
  const buildings: Building[] = [];
  const billboards: Billboard[] = [];

  const addAd = (b: Omit<Billboard, "pickA" | "pickB" | "code" | "seed" | "wake">, code = false, picks?: [number, number]) => {
    const dist = Math.hypot(b.center[0], b.center[2]);
    const pickA = picks ? picks[0] : r();
    const pickB = picks ? picks[1] : r();
    billboards.push({ ...b, pickA, pickB, code, seed: r(), wake: Math.min(1, dist / CORE + (r() - 0.5) * 0.08) });
  };

  // A screen on one wall of a building, starting drop below the roof line. lateral runs along the
  // wall. Returns how far down the wall the screen reaches, so another can go below it.
  const dressWall = (bl: Building, nx: number, nz: number, near: number, drop = 0) => {
    const wall = nz ? bl.w : bl.d;
    const top = bl.base + bl.h - drop;
    const room = bl.h - drop;
    if (room < 5) return bl.h;
    const place = (lateral: number, y: number, w: number, h: number, shape: AdShape, code = false) => {
      const cx = bl.x + nx * (bl.w / 2 + 0.14) + (nz ? lateral : 0);
      const cz = bl.z + nz * (bl.d / 2 + 0.14) + (nx ? lateral : 0);
      addAd({ center: [cx, y, cz], normal: [nx, nz], w, h, shape }, code);
    };
    const gap = lerp(0.4, 2.4, r());
    if (r() < near * 0.42) {
      const h = Math.min(room * 0.8, (wall * 0.95) / 1.6);
      const w = h * 1.6;
      if (w > 5) {
        place((wall - w) * 0.5 * lerp(-1, 1, r()), top - h / 2 - gap, w, h, "wide", r() < 0.14);
        return drop + h + gap;
      }
    }
    const pick = r();
    if (pick < 0.5) {
      const h = Math.min((wall * lerp(0.6, 0.94, r())) / 1.6, room * 0.55);
      const w = h * 1.6;
      if (w < 4) return bl.h;
      place(lerp(-1, 1, r()) * (wall - w) * 0.5, top - h / 2 - gap, w, h, "wide", r() < 0.14);
      return drop + h + gap;
    }
    if (pick < 0.8) {
      // tall sign running down a corner
      const w = Math.min(Math.max(wall * 0.2, 2), 6.5);
      const h = Math.min(w * 2.5, room * 0.85);
      if (h < 4) return bl.h;
      place((r() < 0.5 ? -1 : 1) * (wall / 2 - w / 2 - 0.25), top - h / 2 - gap, h / 2.5, h, "tall", r() < 0.12);
      return drop + h + gap;
    }
    const s = Math.min(wall * 0.5, room * 0.42);
    if (s < 3) return bl.h;
    place(lerp(-1, 1, r()) * (wall - s) * 0.5, top - s / 2 - gap, s, s, "square");
    return drop + s + gap;
  };

  for (let i = 0; i < XS.length - 1; i++) {
    for (let j = 0; j < ZS.length - 1; j++) {
      // the tower's block is laid out by hand below
      if ((XS[i] === -20 || XS[i] === 0) && ZS[j] === -42) continue;
      const x0 = XS[i] + halfWidth(XS[i]) + SIDEWALK;
      const x1 = XS[i + 1] - halfWidth(XS[i + 1]) - SIDEWALK;
      const z0 = ZS[j] + halfWidth(ZS[j]) + SIDEWALK;
      const z1 = ZS[j + 1] - halfWidth(ZS[j + 1]) - SIDEWALK;
      const lots: [number, number, number, number][] = [];
      const coreBlock = Math.abs(x0 + x1) < CORE * 2 && Math.abs(z0 + z1) < CORE * 2;
      splitLots(x0, x1, z0, z1, r, lots, coreBlock ? lerp(8, 15, r()) : lerp(13, 22, r()));

      for (const [lx0, lx1, lz0, lz1] of lots) {
        const x = (lx0 + lx1) / 2;
        const z = (lz0 + lz1) / 2;
        const w = lx1 - lx0 - 0.5;
        const d = lz1 - lz0 - 0.5;
        const dist = Math.hypot(x, z);
        const core = Math.abs(x) < CORE && Math.abs(z) < CORE;
        // the corners of the crossing stay open, like the squares around Shibuya's
        if (Math.abs(x) < 20 && z > 0 && z < 24) continue;

        let h = lerp(14, 48, Math.pow(r(), 1.3)) * lerp(1.15, 0.7, Math.min(1, dist / 240));
        if (z < -6 && Math.abs(x) < 110) h *= 1.3;
        // leave a clear view along the avenue to the tower
        if (x > -30 && x < 40 && z > 6 && z < 78) h = Math.min(h, lerp(9, 18, r()));
        h = Math.max(6, Math.min(h, heightCap(x, z)));
        const bl: Building = { x, z, w, d, h, base: 0, seed: r() };
        buildings.push(bl);

        // setbacks and roof plant give the skyline some shape
        if (h > 14 && r() < 0.32) {
          const top: Building = { x, z, w: w * lerp(0.5, 0.78, r()), d: d * lerp(0.5, 0.78, r()), h: Math.min(lerp(3, 11, r()), heightCap(x, z) - h), base: h, seed: r() };
          if (top.h > 1.5) buildings.push(top);
        }
        for (let k = 0; k < 2 && w > 8; k++) {
          if (r() < 0.55) buildings.push({ x: x + lerp(-0.35, 0.35, r()) * w, z: z + lerp(-0.35, 0.35, r()) * d, w: lerp(1, 2.6, r()), d: lerp(1, 2.6, r()), h: lerp(0.5, 1.3, r()), base: h, seed: r() });
        }

        if (!core) continue;
        const near = Math.max(0, 1 - dist / 90);
        const weight = (0.5 + near * 0.9) * detail.adShare;
        const dress = (nx: number, nz: number, chance: number) => {
          let drop = 0;
          for (let n = 0; n < 3 && r() < (n ? near * 0.8 + 0.1 : chance * weight); n++) drop = dressWall(bl, nx, nz, near, drop);
        };
        dress(0, 1, 0.95);
        dress(1, 0, 0.85);
        dress(-1, 0, 0.65);
        dress(0, -1, 0.2);
        // a sign standing on the roof
        if (r() < 0.16 * weight && w > 7) {
          const sh = Math.min(w / 1.6, 7);
          addAd({ center: [x, h + sh / 2 + 0.5, z + d / 2 - 0.4], normal: [0, 1], w: sh * 1.6, h: sh, shape: "wide" });
        }
      }
    }
  }

  // The tower itself, with a stack of screens below the dark one
  const tower: Building = { x: TOWER.x, z: TOWER.z, w: TOWER.w, d: TOWER.d, h: TOWER.h, base: 0, seed: 0.12 };
  buildings.push(tower, { x: TOWER.x, z: TOWER.z, w: TOWER.w * 0.55, d: TOWER.d * 0.55, h: 5, base: TOWER.h, seed: 0.61 });
  const front = TOWER_FRONT + 0.14;
  // hand-picked ads for the tower: each is a position in cityArt's list for that shape
  const wideAd = (i: number) => (i + 0.5) / 16;
  const squareAd = (i: number) => (i + 0.5) / 8;
  const stack: [number, number, number, number, AdShape, [number, number]][] = [
    [-7.5, 20.2, 15.6, 9.75, "wide", [wideAd(0), wideAd(11)]],
    [8.75, 20.2, 15.6, 9.75, "wide", [wideAd(3), wideAd(8)]],
    [-9, 9.8, 15.6, 9.75, "wide", [wideAd(7), wideAd(5)]],
    [3.5, 9.8, 7.8, 9.75, "square", [squareAd(0), squareAd(2)]],
    [12, 9.8, 7.8, 9.75, "square", [squareAd(3), squareAd(6)]],
  ];
  for (const [x, y, w, h, shape, picks] of stack) addAd({ center: [x, y, front], normal: [0, 1], w, h, shape }, false, picks);
  for (const nx of [-1, 1]) {
    const sideX = TOWER.x + nx * (TOWER.w / 2 + 0.14);
    addAd({ center: [sideX, 32, TOWER.z + 2], normal: [nx, 0], w: 18, h: 11.25, shape: "wide" });
    addAd({ center: [sideX, 16, TOWER.z + 2], normal: [nx, 0], w: 18, h: 11.25, shape: "wide" });
  }

  // Traffic, lane by lane; the main road's cars stop short of the crossing
  const cars: Car[] = [];
  const lane = (ax: number, az: number, bx: number, bz: number, half: number) => {
    const len = Math.hypot(bx - ax, bz - az);
    const dx = (bx - ax) / len;
    const dz = (bz - az) / len;
    for (const way of [1, -1]) {
      const offset = (half / 2) * way;
      const n = Math.floor((len / 15) * detail.cars);
      for (let i = 0; i < n; i++) {
        const sx = way > 0 ? ax : bx;
        const sz = way > 0 ? az : bz;
        cars.push({ x: sx - dz * offset, z: sz + dx * offset, dx: dx * way, dz: dz * way, len, speed: lerp(6, 13, r()), seed: r(), tone: r() });
      }
    }
  };
  for (const x of XS) {
    if (Math.abs(x) <= CORE && x !== 0) lane(x, -CORE, x, CORE, halfWidth(x));
  }
  for (const z of ZS) {
    if (Math.abs(z) > CORE) continue;
    if (z === 0) {
      lane(13, 0, CORE, 0, 7);
      lane(-CORE, 0, -13, 0, 7);
    } else {
      lane(-CORE, z, CORE, z, halfWidth(z));
    }
  }
  lane(0, 13, 0, CORE, 7);

  // People on the crossing, waiting at its corners and milling in front of the tower
  const people: Person[] = [];
  const walk = (a: [number, number], b: [number, number], spread: number, share: number) => {
    const n = Math.floor(detail.people * share);
    const nx = -(b[1] - a[1]);
    const nz = b[0] - a[0];
    const len = Math.hypot(nx, nz) || 1;
    for (let i = 0; i < n; i++) {
      const off = lerp(-spread, spread, r());
      const ox = (nx / len) * off;
      const oz = (nz / len) * off;
      people.push({ a: [a[0] + ox, a[1] + oz], b: [b[0] + ox, b[1] + oz], phase: r(), speed: lerp(0.02, 0.06, r()), tone: r() });
    }
  };
  walk([-9, -9], [9, 9], 2.6, 0.17);
  walk([9, -9], [-9, 9], 2.6, 0.17);
  walk([-9.5, -6], [-9.5, 6], 1.6, 0.08);
  walk([9.5, -6], [9.5, 6], 1.6, 0.08);
  walk([-6, 9.5], [6, 9.5], 1.6, 0.08);
  walk([-6, -9.5], [6, -9.5], 1.6, 0.08);
  walk([-16, -13], [16, -13], 2, 0.14);
  // corners and the pavements along the main road
  for (const [cx, cz] of [[-11, 11], [11, 11], [-11, -9], [11, -9]] as const) walk([cx - 2, cz], [cx + 2, cz], 1.6, 0.03);
  walk([-8, 14], [-8, 70], 0.9, 0.04);
  walk([8, 14], [8, 70], 0.9, 0.04);
  walk([-18, 12], [-10, 20], 3, 0.03);
  walk([18, 12], [10, 20], 3, 0.03);
  walk([14, -8], [70, -8], 0.9, 0.02);
  walk([-14, 8], [-70, 8], 0.9, 0.02);

  const trees: Tree[] = [];
  const treeLine = (x0: number, z0: number, x1: number, z1: number, step: number) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    for (let s = 0; s <= len; s += step) {
      if (r() < 0.8) trees.push({ x: x0 + ((x1 - x0) * s) / len + lerp(-0.4, 0.4, r()), z: z0 + ((z1 - z0) * s) / len + lerp(-0.4, 0.4, r()), size: lerp(1, 1.7, r()), tone: r() });
    }
  };
  treeLine(-8.4, 14, -8.4, 100, 7);
  treeLine(8.4, 14, 8.4, 100, 7);
  treeLine(14, 8.4, 100, 8.4, 8);
  treeLine(-14, 8.4, -100, 8.4, 8);
  trees.push({ x: -15, z: -10.5, size: 1.8, tone: 0.3 }, { x: 15.5, z: -10.5, size: 1.6, tone: 0.7 });
  trees.push({ x: -15, z: 15, size: 2.2, tone: 0.2 }, { x: -12, z: 19, size: 1.9, tone: 0.8 }, { x: 15, z: 16, size: 2.3, tone: 0.6 }, { x: 11.5, z: 20, size: 1.8, tone: 0.1 });

  // Code pouring off the bottom edge of some screens near the crossing
  const falls: Column[] = [];
  for (const b of billboards) {
    if (falls.length > 130) break;
    const bottom = b.center[1] - b.h / 2;
    if (bottom < 7 || b.w < 7 || b.wake > 0.5 || r() > 0.55) continue;
    const n = 3 + Math.floor(r() * 4);
    const [nx, nz] = b.normal;
    for (let k = 0; k < n; k++) {
      const lateral = lerp(-b.w * 0.44, b.w * 0.44, (k + 0.5) / n);
      falls.push({
        x: b.center[0] + nx * 0.5 + (nz ? lateral : 0),
        z: b.center[2] + nz * 0.5 + (nx ? lateral : 0),
        top: bottom,
        count: Math.floor(bottom / 0.62),
        spacing: 0.62,
        size: 0.55,
        speed: lerp(6, 13, r()),
        seed: r(),
      });
    }
  }

  // Pools of coloured light along the busiest streets
  const pools: { x: number; z: number; size: number; pick: number }[] = [];
  for (let i = 0; i < 60; i++) {
    const along = lerp(8, 120, Math.pow(r(), 1.5)) * (r() < 0.5 ? -1 : 1);
    const across = lerp(-7, 7, r());
    const onX = r() < 0.5;
    if (!onX && along < 0) continue;
    pools.push({ x: onX ? along : across, z: onX ? across : along, size: lerp(14, 34, r()), pick: r() });
  }

  return { buildings, billboards, cars, people, trees, falls, pools };
}

// Falling code above the city, which the camera dives through
export function buildClouds(count: number) {
  const r = rng(7);
  const cols: Column[] = [];
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 95;
    cols.push({
      x: Math.cos(a) * d,
      z: Math.sin(a) * d,
      top: lerp(96, 116, r()),
      count: 44,
      spacing: 1,
      size: 0.72,
      speed: lerp(7, 15, r()),
      seed: r(),
    });
  }
  return cols;
}

// Code leaking from the name the journey opens on: a column under the lowest lit cell of a grid
// column, so streams start exactly where a letter ends. pixels is the name mask, white on black.
export function buildLeaks(
  pixels: ImageData,
  grid: [number, number],
  box: { w: number; h: number; centerY: number },
  share: number,
) {
  const r = rng(11);
  const [cols, rows] = grid;
  const cell = box.w / cols;
  const out: Column[] = [];
  for (let i = 0; i < cols; i++) {
    if (r() > share) continue;
    const px = Math.floor(((i + 0.5) / cols) * pixels.width);
    for (let row = rows - 1; row >= 0; row--) {
      const py = Math.floor(((row + 0.5) / rows) * pixels.height);
      if (pixels.data[(py * pixels.width + px) * 4] < 128) continue;
      out.push({
        x: ((i + 0.5) / cols - 0.5) * box.w,
        z: 0.02,
        top: box.centerY + box.h / 2 - ((row + 1.5) / rows) * box.h,
        count: 16 + Math.floor(Math.pow(r(), 1.7) * 64),
        spacing: cell * 1.12,
        size: cell * 1.12,
        speed: lerp(16, 38, r()),
        seed: r(),
      });
      break;
    }
  }
  return out;
}

// In the Discovery beat, a route lights up along the streets for each page of the site
export const pagePaths: { label: string; points: [number, number][] }[] = [
  { label: "HOME", points: [[-4, -12], [-4, -3], [-7, -1.5], [-38, -1.5]] },
  { label: "ABOUT", points: [[4, -12], [4, -3], [7, -1.5], [38, -1.5]] },
  { label: "SERVICES", points: [[-1.8, -12], [-1.8, 24], [-4, 26], [-30, 26]] },
  { label: "CONTACT", points: [[1.8, -12], [1.8, 24], [4, 26], [30, 26]] },
];
