import { NAME_TALL, NAME_WIDE, nameLayout } from "./name";

// What the landing shows before the 3D scene is ready: the same name the scene opens on, drawn in
// plain SVG so it paints instantly. Code characters only, no katakana: those would make the browser
// load a large system CJK font before it could paint this first screen.

const ROWS = ["7{0;3=1x<4(9}2*/", "8;[5#6:0=1+0$&7>", "4)/8:2!9{36>3=|0", "1<7;x0{=9}(4/*2#", "6#5[;:80+1=0>7&$", "9!2:/8)4=3{0|>63", "0;x1=7<3{4}2(9#/"];

// Fades each drip out over its own length
const DRIP_LENGTHS = [26, 12, 34, 18, 9, 30, 15, 22, 38, 11, 27, 16, 32, 20];

function NameMark({ id, lines, cols, className }: { id: string; lines: string[]; cols: number; className: string }) {
  const { d, width, height, drips } = nameLayout(lines);
  const cell = width / cols;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={`block w-full overflow-visible ${className}`}>
      <defs>
        <pattern id={`${id}-code`} width={cell * 16} height={cell * ROWS.length} patternUnits="userSpaceOnUse">
          {ROWS.map((row, i) => (
            <text
              key={row}
              y={(i + 0.82) * cell}
              fontFamily="ui-monospace, Consolas, Menlo, monospace"
              fontSize={cell * 0.86}
              letterSpacing={cell * 0.48}
              fill="var(--phosphor)"
            >
              {row}
            </text>
          ))}
        </pattern>
        <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id={`${id}-drip`} maskContentUnits="objectBoundingBox">
          <rect width="1" height="1" fill={`url(#${id}-fade)`} />
        </mask>
      </defs>
      {drips.map((x, i) => (
        <rect key={x} x={x} y={height + cell * 0.3} width={cell} height={DRIP_LENGTHS[i % DRIP_LENGTHS.length]} fill={`url(#${id}-code)`} mask={`url(#${id}-drip)`} />
      ))}
      <path d={d} fillRule="evenodd" fill="var(--phosphor-dim)" fillOpacity="0.32" />
      <path d={d} fillRule="evenodd" fill={`url(#${id}-code)`} />
    </svg>
  );
}

export function BootPoster({ hidden }: { hidden: boolean }) {
  return (
    <div aria-hidden="true" className={`absolute inset-0 overflow-hidden transition-opacity duration-700 ${hidden ? "opacity-0" : "opacity-100"}`}>
      {/* size and position match NAME_RAISE and nameSpan in name.ts, so the 3D name lands on top of this one */}
      <div className="absolute top-[calc(50%-10.9dvh)] left-1/2 w-[82vw] -translate-x-1/2 -translate-y-1/2 portrait:w-[86vw]">
        <NameMark id="name-wide" lines={NAME_WIDE} cols={126} className="portrait:hidden" />
        <NameMark id="name-tall" lines={NAME_TALL} cols={56} className="landscape:hidden" />
      </div>
    </div>
  );
}
