"use client";

import { useEffect, useRef } from "react";
import { journey } from "@/components/landing/timeline";

// A faint field of code characters fixed behind the whole site. A mouse lights up the characters
// under it, some of them run down their column like rain, and short drops fall now and then on
// their own. Touch screens, reduced motion and Save-Data get the still field only.

// ASCII only: katakana would make the browser fetch a large CJK system font
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$#<>=+*-:;/{}[]()";
const FONT_SIZE = 13;
const CELL_W = 16;
const CELL_H = 22;
const BLANK = 0.42; // share of cells left empty
const BASE_ALPHA = 0.08; // the still field, dim enough that text on top keeps its contrast
const LIT_ALPHA = 0.8; // a freshly lit character
const HEAD = "#dcffe6"; // the brightest characters, at the pointer and the head of each drop
const FADE = 0.38; // seconds for a lit character to fade to about a third
const MAX_DROPS = 48;
const TICK = 160; // ms between still-field changes

type Drop = { col: number; row: number; speed: number; power: number };

const pick = () => (Math.random() * GLYPHS.length) | 0;

export function MatrixTrail() {
  const baseRef = useRef<HTMLCanvasElement>(null);
  const trailRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const base = baseRef.current;
    const trail = trailRef.current;
    const b = base?.getContext("2d");
    const t = trail?.getContext("2d");
    if (!base || !trail || !b || !t) return;

    const root = document.documentElement;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    const animate =
      matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      !nav.connection?.saveData;
    const css = getComputedStyle(root);
    const phosphor = css.getPropertyValue("--phosphor").trim() || "#7cf29a";
    const font = `${FONT_SIZE}px ${css.getPropertyValue("--font-mono-face").trim() || "monospace"}`;

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let glyph = new Uint8Array(0);
    let blank = new Uint8Array(0);
    let heat = new Float32Array(0);
    const live = new Set<number>();
    const drops: Drop[] = [];

    const cellX = (i: number) => (i % cols) * CELL_W;
    const cellY = (i: number) => ((i / cols) | 0) * CELL_H;
    const write = (ctx: CanvasRenderingContext2D, i: number) =>
      ctx.fillText(GLYPHS[glyph[i]], cellX(i) + CELL_W / 2, cellY(i) + (CELL_H - FONT_SIZE) / 2);

    const drawBase = (i: number) => {
      b.clearRect(cellX(i), cellY(i), CELL_W, CELL_H);
      if (!blank[i]) write(b, i);
    };

    // Sizes both canvases to the viewport. Height only grows while the width stays put, so a phone's
    // address bar sliding in and out never redraws the field.
    const layout = () => {
      const w = root.clientWidth;
      const h = w === width ? Math.max(window.innerHeight, height) : window.innerHeight;
      if (w === width && h === height) return;
      width = w;
      height = h;
      cols = Math.ceil(width / CELL_W);
      rows = Math.ceil(height / CELL_H);
      const n = cols * rows;
      glyph = new Uint8Array(n);
      blank = new Uint8Array(n);
      heat = new Float32Array(n);
      live.clear();
      drops.length = 0;
      for (let i = 0; i < n; i++) {
        glyph[i] = pick();
        blank[i] = Math.random() < BLANK ? 1 : 0;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (const [canvas, ctx] of [
        [base, b],
        [trail, t],
      ] as const) {
        canvas.width = Math.ceil(width * dpr);
        canvas.height = Math.ceil(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.font = font;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
      }
      b.fillStyle = phosphor;
      b.globalAlpha = BASE_ALPHA;
      for (let i = 0; i < n; i++) if (!blank[i]) write(b, i);
    };

    // A lit character is drawn on the trail canvas and taken off the still one, so the two never overlap
    const light = (i: number, amount: number) => {
      if (amount <= heat[i]) return;
      if (!live.has(i)) {
        live.add(i);
        b.clearRect(cellX(i), cellY(i), CELL_W, CELL_H);
      }
      heat[i] = amount;
    };

    const clearTrail = () => {
      t.clearRect(0, 0, width, height);
      for (const i of live) {
        heat[i] = 0;
        drawBase(i);
      }
      live.clear();
      drops.length = 0;
    };

    // The landing's 3D scene covers the page until it hands off, so nothing here would be seen
    const covered = () => journey.covering;

    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      // a frame's timestamp can sit just before the wake-up time, so clamp at zero too
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (covered()) {
        clearTrail();
        raf = 0;
        return;
      }

      for (let k = drops.length - 1; k >= 0; k--) {
        const d = drops[k];
        const from = Math.floor(d.row);
        d.row += d.speed * dt;
        d.power -= dt * 0.7;
        const to = Math.min(rows - 1, Math.floor(d.row));
        for (let r = Math.max(0, from + 1); r <= to; r++) {
          const i = r * cols + d.col;
          glyph[i] = pick();
          light(i, d.power);
        }
        if (d.power <= 0 || d.row >= rows) drops.splice(k, 1);
      }

      const decay = Math.exp(-dt / FADE);
      for (const i of live) {
        t.clearRect(cellX(i), cellY(i), CELL_W, CELL_H);
        heat[i] *= decay;
        // fade back down to exactly the still field, then hand the cell back to it
        const floor = blank[i] ? 0 : BASE_ALPHA;
        if (heat[i] < 0.03) {
          heat[i] = 0;
          live.delete(i);
          drawBase(i);
          continue;
        }
        if (Math.random() < heat[i] * 0.1) glyph[i] = pick();
        t.globalAlpha = floor + heat[i] * (LIT_ALPHA - floor);
        t.fillStyle = heat[i] > 0.8 ? HEAD : phosphor;
        write(t, i);
      }

      raf = live.size || drops.length ? requestAnimationFrame(frame) : 0;
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    let px = 0;
    let py = 0;
    let lastMove = -Infinity;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || covered() || !cols) return;
      const x = e.clientX;
      const y = e.clientY;
      // fill in the path since the last event so a quick flick still leaves an unbroken line,
      // unless the pointer has just come back from outside the window
      const joined = e.timeStamp - lastMove < 120;
      const steps = joined ? Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / (CELL_W / 2))) : 1;
      for (let s = 1; s <= steps; s++) {
        const c = Math.floor((joined ? px + ((x - px) * s) / steps : x) / CELL_W);
        const r = Math.floor((joined ? py + ((y - py) * s) / steps : y) / CELL_H);
        if (c < 0 || r < 0 || c >= cols || r >= rows) continue;
        const i = r * cols + c;
        const fresh = heat[i] < 0.5;
        light(i, 1);
        if (!fresh) continue;
        if (drops.length < MAX_DROPS && Math.random() < 0.18) {
          drops.push({ col: c, row: r, speed: 12 + Math.random() * 10, power: 0.85 });
        }
        // a stray neighbour now and then keeps the line from looking drawn with a ruler
        if (Math.random() < 0.25) {
          const nc = c + (Math.random() < 0.5 ? -1 : 1);
          if (nc >= 0 && nc < cols) light(r * cols + nc, 0.45);
        }
      }
      px = x;
      py = y;
      lastMove = e.timeStamp;
      wake();
    };

    // The still field slowly changes, and now and then a short drop falls by itself
    const tick = () => {
      if (document.hidden || covered() || !cols) return;
      const n = cols * rows;
      const changes = Math.max(1, (n * 0.004) | 0);
      for (let k = 0; k < changes; k++) {
        const i = (Math.random() * n) | 0;
        if (live.has(i)) continue;
        glyph[i] = pick();
        blank[i] = Math.random() < BLANK ? 1 : 0;
        drawBase(i);
      }
      if (drops.length < MAX_DROPS && Math.random() < TICK / 900) {
        drops.push({ col: (Math.random() * cols) | 0, row: Math.random() * rows, speed: 8 + Math.random() * 8, power: 0.4 });
        wake();
      }
    };

    let cancelled = false;
    let timer = 0;
    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        cancelAnimationFrame(raf);
        raf = 0;
        t.clearRect(0, 0, width, height);
        layout();
      }, 200);
    };

    // Drawn once the page is idle, so it never competes with the first paint
    const startUp = async () => {
      try {
        await document.fonts.load(font);
      } catch {
        // draw with whichever font is ready
      }
      if (cancelled) return;
      layout();
      root.dataset.trail = "on";
      window.addEventListener("resize", onResize, { passive: true });
      if (!animate) return;
      window.addEventListener("pointermove", onMove, { passive: true });
      timer = window.setInterval(tick, TICK);
    };
    const hasIdle = typeof window.requestIdleCallback === "function";
    const idle = hasIdle
      ? window.requestIdleCallback(() => void startUp(), { timeout: 2000 })
      : window.setTimeout(() => void startUp(), 300);

    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
      clearInterval(timer);
      clearTimeout(resizeTimer);
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      delete root.dataset.trail;
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <canvas ref={baseRef} className="absolute top-0 left-0" />
      <canvas ref={trailRef} className="absolute top-0 left-0" />
    </div>
  );
}
