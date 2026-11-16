"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { scrollToTarget } from "@/components/site/SmoothScroll";
import { profile } from "@/content/profile";
import { shouldPlayIntro } from "@/lib/intro";
import { detectTier, type Tier } from "@/lib/quality";
import { clock } from "@/lib/time";
import { BootPoster } from "./BootPoster";
import { JourneyBoundary } from "./JourneyBoundary";
import { beatAt, beats, clamp01, journey, lines, progressAt, range, window01 } from "./timeline";

// The 3D code is only downloaded once the visitor interacts, so the first paint stays as light
// as the rest of the site.
const JourneyCanvas = dynamic(() => import("./journey/JourneyCanvas"), { ssr: false });

type Mode = "pending" | "on" | "off";

export function LandingStage() {
  const [mode, setMode] = useState<Mode>("pending");
  const [tier, setTier] = useState<Tier>("high");
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const [times, setTimes] = useState<{ you: string; ist: string } | null>(null);

  const lineRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const hudRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const beatRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);

  const start = useCallback(() => {
    const root = document.documentElement;
    const t = detectTier();
    if (!shouldPlayIntro() || t === "low") {
      delete root.dataset.intro;
      setMode("off");
      return;
    }
    root.dataset.intro = "on";
    setTier(t);
    setMode("on");
    // turning the journey back on makes the landing taller; keep a link like /#work on its section
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target) requestAnimationFrame(() => target.scrollIntoView());
  }, []);

  // Skipping (or a WebGL failure) only affects this visit; the next visit plays the journey again
  const stop = useCallback(() => {
    const root = document.documentElement;
    delete root.dataset.intro;
    for (const el of document.querySelectorAll<HTMLElement>(".landing-hero, .site-nav")) {
      el.style.removeProperty("opacity");
      el.style.removeProperty("pointer-events");
      el.style.removeProperty("visibility");
    }
    setMode("off");
    setReady(false);
    journey.progress = 0;
    journey.readyAt = -1;
    journey.covering = false;
  }, []);

  // Decide once mounted. The boot script already made the same call before first paint.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads browser-only state once on mount
    start();
    const onReplay = () => {
      journey.progress = 0;
      journey.readyAt = -1;
      start();
      requestAnimationFrame(() => scrollToTarget(0, true));
    };
    window.addEventListener("kb:replay-intro", onReplay);
    return () => window.removeEventListener("kb:replay-intro", onReplay);
  }, [start]);

  // Start downloading the scene on the first sign of a person. Until then the poster stands in,
  // so a visitor (or a crawler) who never touches the page never pays for the 3D.
  useEffect(() => {
    if (mode !== "on" || load) return;
    const go = () => setLoad(true);
    const events = ["pointermove", "pointerdown", "wheel", "touchstart", "keydown", "scroll"] as const;
    events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, go));
  }, [mode, load]);

  // HUD clock
  useEffect(() => {
    if (mode !== "on") return;
    const update = () => {
      const now = new Date();
      setTimes({ you: clock(now), ist: clock(now, profile.timeZone) });
    };
    update();
    const id = setInterval(update, 30_000);
    return () => clearInterval(id);
  }, [mode]);

  // Per-frame: read scroll progress through the pinned section and drive the DOM overlay
  useEffect(() => {
    if (mode !== "on") return;
    const section = document.querySelector<HTMLElement>(".landing");
    const stage = document.querySelector<HTMLElement>(".landing-stage");
    const hero = document.querySelector<HTMLElement>(".landing-hero");
    const nav = document.querySelector<HTMLElement>(".site-nav");
    if (!section || !hero) return;
    let raf = 0;
    let lastP = -1;
    let lastBeat = -1;
    let lastActive = true;
    // dev only: ?p=0.6 pins the journey at a point, for checking a beat without scrolling
    const pinned = process.env.NODE_ENV === "development" ? Number(new URLSearchParams(location.search).get("p") ?? NaN) : NaN;

    // measure the section only when its size changes, so frames never force a layout
    let top = 0;
    let span = 1;
    // The pinned stage is taller than the screen when the hero is, so the journey ends exactly
    // when the stage lets go, and the rest of the hero scrolls up into view
    const measure = () => {
      top = section.getBoundingClientRect().top + window.scrollY;
      span = Math.max(1, section.offsetHeight - (stage?.offsetHeight ?? window.innerHeight));
      lastP = -1;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(section);
    if (stage) ro.observe(stage);

    const frame = () => {
      raf = requestAnimationFrame(frame);
      // stop rendering the scene once the landing has scrolled out of view
      const onScreen = window.scrollY < top + span + window.innerHeight;
      if (onScreen !== lastActive) {
        lastActive = onScreen;
        setActive(onScreen);
      }

      const p = Number.isFinite(pinned) ? pinned : progressAt(clamp01((window.scrollY - top) / span));
      if (p === lastP) return;
      lastP = p;
      journey.progress = p;
      journey.covering = p < 0.97;

      // the scene dissolves to black while the screen fills the view, then the real hero fades in
      const heroIn = range(p, 0.976, 0.995);
      hero.style.opacity = heroIn.toFixed(3);
      hero.style.pointerEvents = heroIn > 0.9 ? "auto" : "none";
      if (nav) {
        nav.style.opacity = range(p, 0.97, 1).toFixed(3);
        nav.style.visibility = p > 0.97 ? "visible" : "hidden";
      }

      if (hudRef.current) hudRef.current.style.opacity = String(1 - range(p, 0.9, 0.97));
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      if (hintRef.current) hintRef.current.style.opacity = String(1 - range(p, 0.005, 0.04));
      if (sceneRef.current) sceneRef.current.style.opacity = String(1 - range(p, 0.962, 0.978));
      lines.forEach((l, i) => {
        const el = lineRefs.current[i];
        if (!el) return;
        const o = window01(p, l.start, l.end, 0.025);
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translateY(${(1 - o) * 14}px)`;
      });

      const b = beatAt(p);
      if (b !== lastBeat && beatRef.current) {
        lastBeat = b;
        beatRef.current.textContent = `${String(b + 1).padStart(2, "0")} / ${String(beats.length).padStart(2, "0")} · ${beats[b].label}`;
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      journey.covering = false;
    };
  }, [mode]);

  const skip = () => {
    stop();
    scrollToTarget(0, true);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(".landing-hero h1")?.focus());
  };

  if (mode === "off") return null;

  return (
    <div className="landing-journey absolute inset-x-0 top-0 z-0 h-dvh overflow-hidden">
      {/* the scene's black backdrop dissolves with it, so the hero lands on the same code field as the rest of the site */}
      <div ref={sceneRef} className="absolute inset-0 bg-bg">
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
          {mode === "on" && load && (
            <JourneyBoundary onError={stop}>
              <JourneyCanvas tier={tier} active={active} onReady={() => setReady(true)} />
            </JourneyBoundary>
          )}
        </div>
        <BootPoster hidden={ready} />

        {/* keeps the captions and corner labels readable over bright billboards */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[46dvh] bg-gradient-to-t from-black/70 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-[16dvh] bg-gradient-to-b from-black/55 to-transparent" />
      </div>

      {/* one plain line per beat */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[16dvh] z-10 mx-auto max-w-6xl px-4 md:bottom-[14dvh] md:px-8">
        {lines.map((l, i) => (
          <p
            key={l.id}
            ref={(el) => {
              lineRefs.current[i] = el;
            }}
            className="absolute right-4 bottom-0 left-4 max-w-[22ch] text-3xl leading-tight font-semibold tracking-tight text-balance opacity-0 [text-shadow:0_2px_24px_#000] md:right-auto md:left-8 md:text-5xl"
          >
            {l.text}
          </p>
        ))}
      </div>

      <p
        ref={hintRef}
        className="pointer-events-none absolute inset-x-0 bottom-[12dvh] z-10 text-center font-mono text-xs tracking-[0.3em] text-phosphor uppercase [text-shadow:0_0_10px_var(--bg),0_0_4px_var(--bg)] md:bottom-[7dvh]"
      >
        Scroll to enter the city <span className="scan-pulse inline-block">↓</span>
      </p>

      <div ref={hudRef} className="pointer-events-none absolute inset-0 z-20 font-mono text-[11px] tracking-[0.16em] text-muted uppercase">
        <div className="absolute top-5 left-4 md:left-8">
          <p className="text-ink">
            <span className="text-phosphor">K</span>aran Bhandari
          </p>
          <p>Freelance web developer</p>
        </div>
        {times && (
          <p className="absolute top-5 right-4 hidden text-right sm:block md:right-8">
            You {times.you}
            <br />
            Karan {times.ist} IST
          </p>
        )}
        <div className="absolute right-4 bottom-5 left-4 flex items-end justify-between gap-4 md:right-8 md:left-8">
          <div className="w-40 sm:w-56">
            <span ref={beatRef} className="block text-phosphor">
              01 / 07 · Boot
            </span>
            <span className="mt-2 block h-px w-full bg-line">
              <span ref={barRef} className="block h-px w-full origin-left scale-x-0 bg-phosphor" />
            </span>
          </div>
          <button
            type="button"
            onClick={skip}
            className="pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong bg-bg/70 px-4 text-ink backdrop-blur hover:border-phosphor hover:text-phosphor"
          >
            Skip intro <span aria-hidden="true">↓</span>
          </button>
        </div>
      </div>
    </div>
  );
}
