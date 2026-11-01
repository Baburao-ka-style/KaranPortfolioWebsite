"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

const MIN = 360;
const MAX = 1280;

// A real page inside a resizable frame. It uses container queries, so dragging the handle
// reflows it exactly the way the same layout reflows on a phone.
export function ReflowDemo() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [max, setMax] = useState(MAX);
  const [width, setWidth] = useState(MAX);
  const dragging = useRef(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const room = Math.min(MAX, Math.floor(entry.contentRect.width));
      setMax(room);
      setWidth((w) => Math.min(w, room));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const setFromPointer = useCallback(
    (clientX: number) => {
      const el = wrapRef.current;
      if (!el) return;
      const left = el.getBoundingClientRect().left;
      setWidth(Math.round(Math.max(MIN, Math.min(max, clientX - left))));
    },
    [max],
  );

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) setFromPointer(e.clientX);
  };
  const onPointerUp = () => {
    dragging.current = false;
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 120 : 40;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") setWidth((w) => Math.max(MIN, w - step));
    else if (e.key === "ArrowRight" || e.key === "ArrowUp") setWidth((w) => Math.min(max, w + step));
    else if (e.key === "Home") setWidth(MIN);
    else if (e.key === "End") setWidth(max);
    else return;
    e.preventDefault();
  };

  const device = width < 640 ? "PHONE" : width < 1024 ? "TABLET" : "DESKTOP";

  return (
    <div>
      <div className="mb-4 flex items-center justify-between font-mono text-xs tracking-[0.16em] text-muted uppercase">
        <span>
          <span className="text-phosphor">{width}px</span> · {device}
        </span>
        <span className="hidden sm:inline">Drag the handle</span>
      </div>
      <div ref={wrapRef} className="relative">
        <div className="relative h-[460px] overflow-hidden rounded-lg border border-line-strong bg-sunken" style={{ width }}>
          <MiniSite />
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Preview width"
          aria-valuemin={MIN}
          aria-valuemax={max}
          aria-valuenow={width}
          aria-valuetext={`${width} pixels, ${device.toLowerCase()} layout`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          className="absolute top-1/2 flex h-20 w-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none items-center justify-center"
          style={{ left: width }}
        >
          <span className="flex h-14 w-3 items-center justify-center rounded-full border border-phosphor bg-bg">
            <span className="h-6 w-px bg-phosphor" />
          </span>
        </div>
      </div>
    </div>
  );
}

// The demo page reflows on its own container width, not the window's.
function MiniSite() {
  return (
    <div className="@container h-full overflow-y-auto bg-[#f6efe6] text-[#2a2420]" aria-hidden="true">
      <div className="flex items-center justify-between border-b border-[#2a2420]/10 px-5 py-3">
        <span className="font-semibold tracking-tight">Your Business</span>
        <span className="hidden gap-5 text-sm text-[#2a2420]/70 @[640px]:flex">
          <span>Services</span>
          <span>About</span>
          <span>Reviews</span>
          <span className="rounded-full bg-[#a8461d] px-3 text-white">Book now</span>
        </span>
        <span className="flex flex-col gap-1 @[640px]:hidden">
          <span className="block h-0.5 w-5 bg-[#2a2420]" />
          <span className="block h-0.5 w-5 bg-[#2a2420]" />
          <span className="block h-0.5 w-5 bg-[#2a2420]" />
        </span>
      </div>
      <div className="grid gap-5 px-5 py-6 @[768px]:grid-cols-[1.1fr_1fr] @[768px]:items-center @[768px]:py-10">
        <div>
          <p className="text-[11px] font-medium tracking-[0.18em] text-[#a8461d] uppercase">Open six days a week</p>
          <p className="mt-2 text-2xl leading-tight font-semibold @[768px]:text-4xl">Your business, finally easy to find.</p>
          <p className="mt-3 text-sm text-[#2a2420]/70">Bookings, enquiries and updates, all in one place.</p>
          <span className="mt-4 inline-block rounded-full bg-[#1f4e5a] px-4 py-2 text-sm text-white">Book a visit</span>
        </div>
        <div className="aspect-[4/3] rounded-md bg-[linear-gradient(135deg,#f0a868,#d9663b_45%,#1f4e5a)]" />
      </div>
      <div className="grid gap-3 px-5 pb-8 @[560px]:grid-cols-2 @[900px]:grid-cols-3">
        {["Services", "Reviews", "Visit us"].map((t) => (
          <div key={t} className="rounded-md border border-[#2a2420]/10 bg-white/60 p-4">
            <p className="font-medium">{t}</p>
            <div className="mt-2 h-1.5 w-4/5 rounded bg-[#2a2420]/10" />
            <div className="mt-1.5 h-1.5 w-3/5 rounded bg-[#2a2420]/10" />
          </div>
        ))}
      </div>
    </div>
  );
}
