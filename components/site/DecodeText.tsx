"use client";

import { useEffect, useRef, useState } from "react";

const GLYPHS = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜ0123456789{}<>/=;:+*";

type Props = {
  text: string;
  as?: "span" | "p" | "h1" | "h2" | "h3";
  className?: string;
  id?: string;
  duration?: number;
};

// Renders the real text for layout, SEO and screen readers, and plays a scramble over it
// (in an aria-hidden overlay) the first time it scrolls into view. The overlay never changes
// the element's size, so there is no layout shift.
export function DecodeText({ text, as: Tag = "span", className, id, duration = 900 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const [scrambled, setScrambled] = useState<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const play = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const settled = Math.floor(t * text.length);
        let out = text.slice(0, settled);
        for (let i = settled; i < text.length; i++) {
          out += text[i] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        setScrambled(t < 1 ? out : null);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          play();
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [text, duration]);

  return (
    <Tag id={id} className={className}>
      <span ref={ref} className="relative block">
        <span style={{ color: scrambled ? "transparent" : undefined }}>{text}</span>
        {scrambled && (
          <span aria-hidden="true" className="absolute inset-0 overflow-hidden">
            {scrambled}
          </span>
        )}
      </span>
    </Tag>
  );
}
