"use client";

import { useEffect } from "react";
import type Lenis from "lenis";

let lenis: Lenis | null = null;

// Scrolls to an element or position, smoothly when Lenis is running.
export function scrollToTarget(target: string | number | HTMLElement, immediate = false) {
  if (lenis) {
    lenis.scrollTo(target, { immediate, offset: 0 });
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target, behavior: immediate ? "instant" : "smooth" });
  else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    el?.scrollIntoView({ behavior: immediate ? "instant" : "smooth" });
  }
}

// Smooth scrolling starts on the first wheel, touch or key press, so a page nobody scrolls
// never runs its frame loop.
export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    const events = ["wheel", "touchstart", "keydown"] as const;
    const start = () => {
      events.forEach((e) => window.removeEventListener(e, start));
      import("lenis").then(({ default: Lenis }) => {
        if (cancelled || lenis) return;
        lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.1 });
      });
    };
    events.forEach((e) => window.addEventListener(e, start, { passive: true }));
    return () => {
      cancelled = true;
      events.forEach((e) => window.removeEventListener(e, start));
      lenis?.destroy();
      lenis = null;
    };
  }, []);
  return null;
}
