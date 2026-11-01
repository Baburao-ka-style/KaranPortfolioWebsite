import { phases, processIntro, rules } from "@/content/process";
import { SectionHeading } from "./SectionHeading";

function Lock() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
      <rect x="3" y="7" width="10" height="7" rx="1" fill="none" stroke="currentColor" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" />
    </svg>
  );
}

export function Process() {
  return (
    <section id="process" aria-labelledby="process-title" className="scroll-mt-16 py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <SectionHeading index="04" label="Process" titleId="process-title" title={processIntro.title} intro={processIntro.body} />
        <ol className="relative grid gap-0">
          {/* the trace that runs down the left edge and draws itself on scroll */}
          <span aria-hidden="true" className="trace-grow absolute top-2 bottom-2 left-[11px] w-px bg-phosphor-dim" />
          {phases.map((p) => (
            <li key={p.n} className="relative pb-10 pl-12 last:pb-0">
              <span aria-hidden="true" className="absolute top-1 left-0 flex size-6 items-center justify-center rounded-full border border-phosphor bg-bg">
                <span className="size-2 rounded-full bg-phosphor" />
              </span>
              <div className="grid gap-4 md:grid-cols-[220px_1fr] md:gap-10">
                <div>
                  <p className="font-mono text-xs tracking-[0.16em] text-faint uppercase">
                    Phase {p.n} · {p.timing}
                  </p>
                  <h3 className="mt-1 text-2xl font-semibold tracking-tight">{p.title}</h3>
                </div>
                <div>
                  <p className="text-lg text-pretty">{p.happens}</p>
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <div className="border-l border-line pl-3">
                      <dt className="font-mono text-xs tracking-wide text-faint uppercase">You get</dt>
                      <dd className="text-muted">{p.youGet}</dd>
                    </div>
                    <div className="border-l border-line pl-3">
                      <dt className="font-mono text-xs tracking-wide text-faint uppercase">Your part</dt>
                      <dd className="text-muted">{p.yourPart}</dd>
                    </div>
                  </dl>
                  {p.gate && (
                    <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-line-strong px-3 py-1.5 font-mono text-xs tracking-wide text-phosphor uppercase">
                      <Lock />
                      {p.gate}
                      <span className="sr-only">: nothing moves on until you sign off</span>
                    </p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-16 border border-line bg-raised/50 p-6 md:p-8">
          <p className="font-mono text-xs tracking-[0.18em] text-phosphor uppercase">Rules that keep projects on time</p>
          <ul className="mt-4 grid gap-2 text-muted md:grid-cols-2">
            {rules.map((r) => (
              <li key={r} className="flex gap-3">
                <span aria-hidden="true" className="text-phosphor">
                  ›
                </span>
                {r}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
