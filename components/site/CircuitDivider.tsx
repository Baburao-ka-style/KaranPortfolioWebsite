// A circuit trace between sections that draws itself as it scrolls into view.
export function CircuitDivider({ flip = false }: { flip?: boolean }) {
  return (
    <div aria-hidden="true" className="mx-auto max-w-6xl px-4 md:px-8">
      <svg viewBox="0 0 1200 48" preserveAspectRatio="none" className={`h-12 w-full ${flip ? "-scale-x-100" : ""}`}>
        <path
          d="M0 24 H340 L364 8 H620 L644 40 H900 L920 24 H1200"
          fill="none"
          stroke="var(--line-strong)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          className="circuit-draw"
          style={{ ["--len" as string]: 1300 }}
        />
        <circle cx="364" cy="8" r="3" fill="var(--phosphor-dim)" />
        <circle cx="644" cy="40" r="3" fill="var(--phosphor-dim)" />
        <circle cx="920" cy="24" r="3" fill="var(--phosphor)" />
      </svg>
    </div>
  );
}
