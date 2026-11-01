import * as THREE from "three";
import { GROUND, type AdShape, type Road } from "./layout";
import { canvas, fonts, texture } from "./textures";

// Artwork for the city, drawn at runtime. The brands are invented so no real company ends up on the
// site; a few signs carry Karan's own name and clients.

type Ctx = CanvasRenderingContext2D;
type Deco = "sun" | "rings" | "bars" | "stripes" | "frame" | "none";
type Ad = { text: string; sub?: string; bg: [string, string]; ink: string; glow: string; deco?: Deco; serif?: boolean };

const JP = `"Yu Gothic", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "MS Gothic"`;

const WIDE: Ad[] = [
  { text: "NOVA", sub: "OPEN ALL NIGHT", bg: ["#ff2d78", "#5b0fb0"], ink: "#fff", glow: "#ff2d9a", deco: "sun" },
  { text: "TOMBAY", sub: "MEDIA · ADS · CONTENT", bg: ["#0b1430", "#1a2a5a"], ink: "#ff5fa2", glow: "#ff5fa2", deco: "stripes" },
  { text: "BHANU ENTERPRISE", sub: "INTERIOR ARCHITECTURE", bg: ["#f3ede2", "#d9cdb8"], ink: "#2b2620", glow: "#f3e4c8", serif: true },
  { text: "光 HIKARI", sub: "THE CITY AFTER DARK", bg: ["#04d8ff", "#0448d8"], ink: "#fff", glow: "#18b4ff", deco: "rings" },
  { text: "LUMA", sub: "SEE IT FIRST", bg: ["#ffffff", "#c8dcff"], ink: "#0a2a8a", glow: "#bcd4ff", deco: "sun" },
  { text: "50% OFF", sub: "TONIGHT ONLY", bg: ["#ff2a12", "#ff9a12"], ink: "#fff", glow: "#ff5a12", deco: "bars" },
  { text: "YOUR BUSINESS HERE", sub: "THIS SPOT COULD BE YOURS", bg: ["#03110a", "#072a16"], ink: "#7cf29a", glow: "#3fdc78", deco: "frame" },
  { text: "VOLT", sub: "CHARGE UP", bg: ["#ffe600", "#ffb300"], ink: "#111", glow: "#ffd400", deco: "stripes" },
  { text: "カラオケ", sub: "KARAOKE 24H", bg: ["#ff4fd8", "#7a14ff"], ink: "#fff", glow: "#d040ff", deco: "rings" },
  { text: "MOCHI", sub: "SWEET THINGS", bg: ["#ffb26b", "#ff5f6d"], ink: "#fff8ef", glow: "#ff8a5f", deco: "sun" },
  { text: "ORBIT", sub: "NEW SEASON", bg: ["#101a78", "#020724"], ink: "#9fd0ff", glow: "#3a5cff", deco: "rings" },
  { text: "TICKETS", sub: "LIVE THIS WEEK", bg: ["#00e0a4", "#006a78"], ink: "#fff", glow: "#00d8b0", deco: "bars" },
  { text: "KARAN BHANDARI", sub: "WEBSITES THAT WORK", bg: ["#050a07", "#0d2415"], ink: "#7cf29a", glow: "#3fdc78", deco: "frame" },
  { text: "PIXEL", sub: "FAST ON EVERY PHONE", bg: ["#071a3a", "#0a4a7a"], ink: "#5fe8ff", glow: "#2ac8ff", deco: "bars" },
  { text: "ラーメン", sub: "RAMEN UNTIL LATE", bg: ["#e0101c", "#7a0410"], ink: "#fff", glow: "#ff2030", deco: "stripes" },
  { text: "OPEN", sub: "24 HOURS", bg: ["#02030a", "#0a1038"], ink: "#38a0ff", glow: "#2078ff", deco: "frame" },
];

const TALL: Ad[] = [
  { text: "ラーメン", bg: ["#d40f1a", "#6d040c"], ink: "#ffe9c8", glow: "#ff2030" },
  { text: "HOTEL", bg: ["#0a1c6a", "#040a30"], ink: "#6fd8ff", glow: "#2a70ff" },
  { text: "BAR", bg: ["#ff2d78", "#7a0a44"], ink: "#fff", glow: "#ff2d78" },
  { text: "カフェ", bg: ["#ffb300", "#c46400"], ink: "#201000", glow: "#ffa800" },
  { text: "SALE", bg: ["#ff3a12", "#a81000"], ink: "#fff", glow: "#ff4a20" },
  { text: "NEON", bg: ["#23f0c7", "#067a70"], ink: "#04211d", glow: "#23e8c0" },
  { text: "24H", bg: ["#6a14ff", "#22056a"], ink: "#fff", glow: "#8a30ff" },
  { text: "CINEMA", bg: ["#f4f4f8", "#b8c4dc"], ink: "#0c1430", glow: "#c8d8ff" },
  { text: "ゲーム", bg: ["#00b8ff", "#0048b0"], ink: "#fff", glow: "#10a0ff" },
  { text: "LIVE", bg: ["#ff14a8", "#46046a"], ink: "#ffe6f6", glow: "#ff20b0" },
];

const SQUARE: Ad[] = [
  { text: "24", bg: ["#ff2d78", "#7a0a54"], ink: "#fff", glow: "#ff2d78", deco: "rings" },
  { text: "%", bg: ["#ffe600", "#ff9a00"], ink: "#201000", glow: "#ffc800", deco: "stripes" },
  { text: "NEW", bg: ["#04d8ff", "#0448d8"], ink: "#fff", glow: "#18b4ff", deco: "sun" },
  { text: "光", bg: ["#ffffff", "#ffd8e8"], ink: "#d4145a", glow: "#ffb8d0" },
  { text: "GO", bg: ["#00e08a", "#00664a"], ink: "#00190f", glow: "#00d890", deco: "bars" },
  { text: "K", bg: ["#050a07", "#0d2415"], ink: "#7cf29a", glow: "#3fdc78", deco: "frame" },
  { text: "夜", bg: ["#3a14ff", "#10056a"], ink: "#fff", glow: "#5030ff", deco: "rings" },
  { text: "LOVE", bg: ["#ff5f6d", "#ffc371"], ink: "#fff", glow: "#ff8060" },
];

function background(ctx: Ctx, x: number, y: number, w: number, h: number, ad: Ad) {
  const g = ctx.createLinearGradient(x, y, x + w * 0.7, y + h);
  g.addColorStop(0, ad.bg[0]);
  g.addColorStop(1, ad.bg[1]);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = ctx.strokeStyle = ad.ink;
  const unit = Math.min(w, h);
  switch (ad.deco) {
    case "sun":
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(x + w * 0.8, y + h * 0.28, unit * 0.34, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "rings":
      ctx.lineWidth = unit * 0.035;
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath();
        ctx.arc(x + w * 0.82, y + h * 0.5, unit * 0.17 * i, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    case "bars":
      for (let i = 0; i < 14; i++) {
        const bh = h * (0.14 + ((i * 7) % 11) * 0.05);
        ctx.fillRect(x + (i / 14) * w, y + h - bh, (w / 14) * 0.62, bh);
      }
      break;
    case "stripes":
      ctx.lineWidth = unit * 0.07;
      for (let i = -4; i < 14; i++) {
        ctx.beginPath();
        ctx.moveTo(x + i * unit * 0.28, y + h);
        ctx.lineTo(x + i * unit * 0.28 + h, y);
        ctx.stroke();
      }
      break;
    case "frame":
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = unit * 0.022;
      ctx.strokeRect(x + unit * 0.06, y + unit * 0.06, w - unit * 0.12, h - unit * 0.12);
      break;
  }
  ctx.restore();
}

// Draws text centred at (cx, cy), shrunk until it fits maxW
function fit(ctx: Ctx, text: string, cx: number, cy: number, maxW: number, size: number, font: (px: number) => string, color: string, glow?: string) {
  let px = size;
  ctx.font = font(px);
  const width = ctx.measureText(text).width;
  if (width > maxW) {
    px *= maxW / width;
    ctx.font = font(px);
  }
  ctx.fillStyle = color;
  ctx.shadowColor = glow ?? "transparent";
  ctx.shadowBlur = glow ? px * 0.35 : 0;
  ctx.fillText(text, cx, cy);
  ctx.shadowBlur = 0;
}

export type AdCell = { rect: [number, number, number, number]; color: THREE.Color };

// Every ad on one 2048 texture, so all the billboards in the city are a single draw call
export function adAtlas() {
  const SIZE = 2048;
  const { c, ctx } = canvas(SIZE, SIZE);
  const { sans } = fonts();
  const heavy = (px: number) => `800 ${px}px ${sans}, ${JP}, sans-serif`;
  const light = (px: number) => `600 ${px}px ${sans}, ${JP}, sans-serif`;
  const serif = (px: number) => `400 ${px}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const cells: Record<AdShape, AdCell[]> = { wide: [], tall: [], square: [] };
  const record = (shape: AdShape, ad: Ad, x: number, y: number, w: number, h: number) => {
    const inset = 2;
    cells[shape].push({
      rect: [(x + inset) / SIZE, 1 - (y + h - inset) / SIZE, (w - inset * 2) / SIZE, (h - inset * 2) / SIZE],
      color: new THREE.Color(ad.glow),
    });
  };

  // 16 wide ads at 512 x 320, in rows at the top and bottom of the sheet
  WIDE.forEach((ad, i) => {
    const row = Math.floor(i / 4);
    const x = (i % 4) * 512;
    const y = row < 3 ? row * 320 : 1728;
    background(ctx, x, y, 512, 320, ad);
    const main = ad.serif ? serif : heavy;
    const glow = ad.bg[0].startsWith("#0") ? ad.glow : undefined;
    fit(ctx, ad.text, x + 256, y + 142, 452, 124, main, ad.ink, glow);
    if (ad.sub) fit(ctx, ad.sub, x + 256, y + 248, 420, 32, ad.serif ? serif : light, ad.ink);
    record("wide", ad, x, y, 512, 320);
  });

  // 10 tall signs at 204 x 512, letters stacked down the sign
  TALL.forEach((ad, i) => {
    const x = i * 204.8;
    const y = 960;
    background(ctx, x, y, 204.8, 512, ad);
    const chars = [...ad.text];
    const step = Math.min(120, 460 / chars.length);
    chars.forEach((ch, k) => fit(ctx, ch, x + 102, y + 256 + (k - (chars.length - 1) / 2) * step, 170, step * 1.05, heavy, ad.ink));
    record("tall", ad, x, y, 204.8, 512);
  });

  // 8 squares at 256 x 256
  SQUARE.forEach((ad, i) => {
    const x = i * 256;
    const y = 1472;
    background(ctx, x, y, 256, 256, ad);
    fit(ctx, ad.text, x + 128, y + 132, 210, 150, heavy, ad.ink, ad.bg[0].startsWith("#0") ? ad.glow : undefined);
    record("square", ad, x, y, 256, 256);
  });

  return { texture: texture(c, true), cells };
}

const BLOCK = "#0f1116";
const ROAD = "#07080b";

function paintRoads(ctx: Ctx, roads: Road[], k: number, to: (v: number) => number) {
  ctx.fillStyle = ROAD;
  for (const r of roads) {
    const horizontal = r.z0 === r.z1;
    if (horizontal) ctx.fillRect(to(r.x0), to(r.z0 - r.half), (r.x1 - r.x0) * k, r.half * 2 * k);
    else ctx.fillRect(to(r.x0 - r.half), to(r.z0), r.half * 2 * k, (r.z1 - r.z0) * k);
  }
}

// The streets of the whole city, seen from above: roads, lane lines and pools of street light
export function groundTexture(roads: Road[]) {
  const size = 2048;
  const k = size / GROUND;
  const to = (v: number) => (v + GROUND / 2) * k;
  const { c, ctx } = canvas(size, size);
  ctx.fillStyle = BLOCK;
  ctx.fillRect(0, 0, size, size);
  paintRoads(ctx, roads, k, to);

  ctx.strokeStyle = "#343741";
  ctx.lineWidth = 1;
  ctx.setLineDash([6, 8]);
  for (const r of roads) {
    ctx.beginPath();
    ctx.moveTo(to(r.x0), to(r.z0));
    ctx.lineTo(to(r.x1), to(r.z1));
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // street lights along every road
  ctx.globalCompositeOperation = "lighter";
  for (const r of roads) {
    const len = Math.hypot(r.x1 - r.x0, r.z1 - r.z0);
    const horizontal = r.z0 === r.z1;
    for (let s = 6; s < len; s += 14) {
      for (const side of [-1, 1]) {
        const x = to(r.x0 + (horizontal ? s : side * (r.half + 0.6)));
        const y = to(r.z0 + (horizontal ? side * (r.half + 0.6) : s));
        const g = ctx.createRadialGradient(x, y, 0, x, y, 15);
        g.addColorStop(0, "rgba(255,200,140,0.32)");
        g.addColorStop(1, "rgba(255,200,140,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - 15, y - 15, 30, 30);
      }
    }
  }
  ctx.globalCompositeOperation = "source-over";
  return texture(c, true);
}

export const PLAZA = 72;

// A sharper close-up of the middle: the scramble crossing and the paved square in front of the tower
export function plazaTexture(roads: Road[]) {
  const size = 1024;
  const k = size / PLAZA;
  const to = (v: number) => (v + PLAZA / 2) * k;
  const { c, ctx } = canvas(size, size);
  ctx.fillStyle = BLOCK;
  ctx.fillRect(0, 0, size, size);

  // paving
  ctx.strokeStyle = "#1a1d24";
  ctx.lineWidth = 1;
  for (let v = -PLAZA / 2; v <= PLAZA / 2; v += 1.6) {
    ctx.beginPath();
    ctx.moveTo(to(v), 0);
    ctx.lineTo(to(v), size);
    ctx.moveTo(0, to(v));
    ctx.lineTo(size, to(v));
    ctx.stroke();
  }
  paintRoads(ctx, roads, k, to);

  const white = "rgba(226,228,236,0.9)";
  ctx.fillStyle = white;
  const bar = 0.62;
  const zebra = (fixed0: number, fixed1: number, from: number, to2: number, vertical: boolean) => {
    for (let v = from; v < to2; v += bar * 2) {
      if (vertical) ctx.fillRect(to(v), to(fixed0), bar * k, (fixed1 - fixed0) * k);
      else ctx.fillRect(to(fixed0), to(v), (fixed1 - fixed0) * k, bar * k);
    }
  };
  zebra(-11.4, -8, -7, 7, true);
  zebra(8, 11.4, -7, 7, true);
  zebra(-11.4, -8, -7, 7, false);
  zebra(8, 11.4, -7, 7, false);

  // the two diagonals that make it a scramble
  for (const angle of [Math.PI / 4, -Math.PI / 4]) {
    ctx.save();
    ctx.translate(to(0), to(0));
    ctx.rotate(angle);
    for (let v = -10; v < 10; v += bar * 2) ctx.fillRect(v * k, -2.5 * k, bar * k, 5 * k);
    ctx.restore();
  }

  // stop lines on the approaches
  ctx.fillRect(to(-7), to(12), 14 * k, 0.5 * k);
  ctx.fillRect(to(12), to(-7), 0.5 * k, 14 * k);
  ctx.fillRect(to(-12.5), to(-7), 0.5 * k, 14 * k);
  return texture(c, true);
}
