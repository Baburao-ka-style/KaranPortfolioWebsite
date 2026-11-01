import * as THREE from "three";

// Everything in the scene is drawn into canvases at runtime: no image downloads.

export const GLYPHS = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜｦﾝ0123456789{}[]()<>/=;:+*-_.#$&|!?ABCDEFKLMNRSTXZ";
export const GLYPH_COUNT = 96;

const PHOSPHOR = "#7cf29a";

export function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return { c, ctx };
}

export function texture(c: HTMLCanvasElement, color: boolean) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

export function fonts() {
  const style = getComputedStyle(document.documentElement);
  return {
    sans: style.getPropertyValue("--font-sans-face").trim() || "system-ui, sans-serif",
    mono: style.getPropertyValue("--font-mono-face").trim() || "ui-monospace, monospace",
  };
}

// 16 x 8 cells of white glyphs on black; shaders read the red channel
export function glyphAtlas() {
  const cell = 64;
  const { c, ctx } = canvas(cell * 16, cell * 8);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `500 ${cell * 0.78}px "MS Gothic", "Hiragino Kaku Gothic ProN", "Noto Sans JP", ${fonts().mono}`;
  [...GLYPHS].slice(0, GLYPH_COUNT).forEach((ch, i) => {
    ctx.fillText(ch, (i % 16) * cell + cell / 2, Math.floor(i / 16) * cell + cell / 2 + 2);
  });
  return texture(c, false);
}

export function glowTexture() {
  const { c, ctx } = canvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.3, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return texture(c, false);
}

type Layout = "desktop" | "mobile";

// The "client" site that gets built on the monitor and phone. The same layout as the
// drag-to-resize demo further down the page.
export function siteTexture(kind: Layout) {
  const { sans } = fonts();
  const desktop = kind === "desktop";
  const W = desktop ? 1600 : 720;
  const H = desktop ? 1000 : 1540;
  const { c, ctx } = canvas(W, H);
  const ink = "#2a2420";

  ctx.fillStyle = "#f6efe6";
  ctx.fillRect(0, 0, W, H);

  const pad = desktop ? 70 : 44;
  ctx.fillStyle = ink;
  ctx.font = `700 ${desktop ? 32 : 34}px ${sans}`;
  ctx.textBaseline = "middle";
  ctx.fillText("Your Business", pad, desktop ? 56 : 70);
  if (desktop) {
    ctx.font = `500 22px ${sans}`;
    ctx.fillStyle = "rgba(42,36,32,0.7)";
    ["Services", "About", "Reviews"].forEach((t, i) => ctx.fillText(t, 880 + i * 150, 56));
    ctx.fillStyle = "#d9663b";
    roundRect(ctx, 1340, 30, 190, 52, 26);
    ctx.fillStyle = "#fff";
    ctx.fillText("Book now", 1384, 57);
  } else {
    ctx.fillStyle = ink;
    for (let i = 0; i < 3; i++) ctx.fillRect(W - pad - 40, 56 + i * 12, 40, 5);
  }
  ctx.fillStyle = "rgba(42,36,32,0.1)";
  ctx.fillRect(0, desktop ? 112 : 140, W, 2);

  const heroTop = desktop ? 230 : 230;
  ctx.fillStyle = "#d9663b";
  ctx.font = `600 ${desktop ? 18 : 22}px ${sans}`;
  ctx.fillText("OPEN SIX DAYS A WEEK", pad, heroTop);
  ctx.fillStyle = ink;
  ctx.font = `700 ${desktop ? 74 : 66}px ${sans}`;
  const headline = desktop ? ["Your business,", "finally easy to find."] : ["Your", "business,", "finally easy", "to find."];
  headline.forEach((l, i) => ctx.fillText(l, pad, heroTop + (desktop ? 90 : 90) + i * (desktop ? 84 : 76)));
  const afterHead = heroTop + 90 + headline.length * (desktop ? 84 : 76);
  ctx.fillStyle = "rgba(42,36,32,0.7)";
  ctx.font = `400 ${desktop ? 26 : 28}px ${sans}`;
  if (desktop) ctx.fillText("Bookings, enquiries and updates, all in one place.", pad, afterHead + 10);
  else ["Bookings, enquiries and updates,", "all in one place."].forEach((l, i) => ctx.fillText(l, pad, afterHead + 10 + i * 40));
  ctx.fillStyle = "#1f4e5a";
  const btnY = afterHead + (desktop ? 60 : 110);
  roundRect(ctx, pad, btnY, 230, 64, 32);
  ctx.fillStyle = "#fff";
  ctx.font = `600 ${desktop ? 24 : 26}px ${sans}`;
  ctx.fillText("Book a visit", pad + 46, btnY + 33);

  // hero image
  const img = desktop ? { x: 860, y: 170, w: 670, h: 500 } : { x: pad, y: btnY + 110, w: W - pad * 2, h: 440 };
  const g = ctx.createLinearGradient(img.x, img.y, img.x + img.w, img.y + img.h);
  g.addColorStop(0, "#f0a868");
  g.addColorStop(0.45, "#d9663b");
  g.addColorStop(1, "#1f4e5a");
  ctx.fillStyle = g;
  roundRect(ctx, img.x, img.y, img.w, img.h, 18);
  ctx.fillStyle = "rgba(255,240,215,0.85)";
  ctx.beginPath();
  ctx.arc(img.x + img.w * 0.72, img.y + img.h * 0.3, img.h * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(31,78,90,0.85)";
  ctx.beginPath();
  ctx.moveTo(img.x, img.y + img.h);
  ctx.quadraticCurveTo(img.x + img.w * 0.35, img.y + img.h * 0.45, img.x + img.w * 0.7, img.y + img.h * 0.8);
  ctx.quadraticCurveTo(img.x + img.w * 0.85, img.y + img.h * 0.65, img.x + img.w, img.y + img.h * 0.72);
  ctx.lineTo(img.x + img.w, img.y + img.h);
  ctx.closePath();
  ctx.fill();

  // cards
  const cards = ["Services", "Reviews", "Visit us"];
  cards.forEach((t, i) => {
    const box = desktop
      ? { x: pad + i * 495, y: 760, w: 470, h: 180 }
      : { x: pad, y: img.y + img.h + 40 + i * 190, w: W - pad * 2, h: 160 };
    if (box.y > H) return;
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    roundRect(ctx, box.x, box.y, box.w, box.h, 14);
    ctx.fillStyle = ink;
    ctx.font = `600 ${desktop ? 28 : 30}px ${sans}`;
    ctx.fillText(t, box.x + 30, box.y + 48);
    ctx.fillStyle = "rgba(42,36,32,0.12)";
    ctx.fillRect(box.x + 30, box.y + 88, box.w * 0.7, 12);
    ctx.fillRect(box.x + 30, box.y + 114, box.w * 0.5, 12);
  });

  return texture(c, true);
}

// The same layout as plain lines, for the Design beat (white on black, read as a mask)
export function wireTexture(kind: Layout) {
  const desktop = kind === "desktop";
  const W = desktop ? 1600 : 720;
  const H = desktop ? 1000 : 1540;
  const { c, ctx } = canvas(W, H);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#fff";
  ctx.fillStyle = "#fff";
  ctx.lineWidth = desktop ? 3 : 4;
  const pad = desktop ? 70 : 44;

  const bar = (x: number, y: number, w: number, h = desktop ? 12 : 14) => ctx.fillRect(x, y, w, h);
  const box = (x: number, y: number, w: number, h: number, cross = false) => {
    ctx.strokeRect(x, y, w, h);
    if (cross) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y + h);
      ctx.moveTo(x + w, y);
      ctx.lineTo(x, y + h);
      ctx.stroke();
    }
  };

  bar(pad, desktop ? 48 : 62, desktop ? 220 : 240, desktop ? 18 : 20);
  if (desktop) {
    [880, 1030, 1180].forEach((x) => bar(x, 50, 100));
    box(1340, 30, 190, 52);
  } else {
    for (let i = 0; i < 3; i++) bar(W - pad - 40, 56 + i * 12, 40, 5);
  }
  ctx.fillRect(0, desktop ? 112 : 140, W, 2);

  const top = desktop ? 220 : 220;
  bar(pad, top, 220);
  const rows = desktop ? [620, 700] : [520, 600, 560, 380];
  rows.forEach((w, i) => bar(pad, top + 70 + i * (desktop ? 84 : 76), w, desktop ? 46 : 42));
  const after = top + 90 + rows.length * (desktop ? 84 : 76);
  bar(pad, after, desktop ? 560 : 520);
  const btnY = after + (desktop ? 60 : 110);
  box(pad, btnY, 230, 64);
  const img = desktop ? { x: 860, y: 170, w: 670, h: 500 } : { x: pad, y: btnY + 110, w: W - pad * 2, h: 440 };
  box(img.x, img.y, img.w, img.h, true);
  for (let i = 0; i < 3; i++) {
    const b = desktop ? { x: pad + i * 495, y: 760, w: 470, h: 180 } : { x: pad, y: img.y + img.h + 40 + i * 190, w: W - pad * 2, h: 160 };
    if (b.y > H) continue;
    box(b.x, b.y, b.w, b.h);
    bar(b.x + 30, b.y + 40, 160);
    bar(b.x + 30, b.y + 88, b.w * 0.6);
  }
  return texture(c, false);
}

// Karan's own hero, which the monitor decodes into just before the hand-off to the real page
export function heroTexture() {
  const { sans, mono } = fonts();
  const W = 1600;
  const H = 1000;
  const { c, ctx } = canvas(W, H);
  ctx.fillStyle = "#050a07";
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = PHOSPHOR;
  ctx.font = `500 22px ${mono}`;
  ctx.fillText("FREELANCE WEB DEVELOPER · REACT · NEXT.JS · NODE.JS", 110, 300);
  ctx.fillStyle = "#e6efe9";
  ctx.font = `600 84px ${sans}`;
  ["A website you're proud to send", "people to, and can update", "yourself."].forEach((l, i) => ctx.fillText(l, 106, 410 + i * 92));
  ctx.fillStyle = "#9db3a6";
  ctx.font = `400 28px ${sans}`;
  ctx.fillText("Custom websites in React, Next.js and Node.js for small businesses and agencies.", 110, 720);
  ctx.fillStyle = PHOSPHOR;
  roundRect(ctx, 110, 780, 250, 64, 32);
  ctx.fillStyle = "#050a07";
  ctx.font = `600 24px ${sans}`;
  ctx.fillText("View Client Work", 140, 820);
  ctx.strokeStyle = "rgba(124,242,154,0.32)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(380, 780, 250, 64, 32);
  ctx.stroke();
  ctx.fillStyle = "#e6efe9";
  ctx.fillText("Book a Free Call", 412, 820);
  return texture(c, true);
}

// The name in white on black: a texture the shader reads per cell, and the pixels for finding
// where each letter ends. No mipmaps: the name is always seen close to its full size.
export function nameMask(d: string, width: number, height: number) {
  const W = 2048;
  const H = Math.ceil((W * height) / width);
  const { c, ctx } = canvas(W, H);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#fff";
  ctx.scale(W / width, H / height);
  ctx.fill(new Path2D(d), "evenodd");
  const tex = texture(c, false);
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  return { texture: tex, pixels: ctx.getImageData(0, 0, W, H) };
}

export function labelTexture(text: string) {
  const { c, ctx } = canvas(512, 128);
  ctx.font = `500 54px ${fonts().mono}`;
  ctx.fillStyle = PHOSPHOR;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`/${text.toLowerCase()}`, 256, 64);
  return texture(c, true);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}
