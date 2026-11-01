import { services } from "@/content/services";
import { SectionHeading } from "./SectionHeading";

export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="scroll-mt-16 py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <SectionHeading
          index="03"
          label="Services"
          titleId="services-title"
          title="What I can build for you"
          intro="Fixed scope, fixed price and a fixed date, agreed in writing before any design starts."
        />
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <li key={s.code} className="hud-corners flex flex-col border border-line bg-raised/60 p-6 transition-colors hover:border-line-strong">
              <p className="font-mono text-xs tracking-[0.18em] text-phosphor uppercase">{s.code}</p>
              <h3 className="mt-3 text-xl font-semibold tracking-tight">{s.title}</h3>
              <p className="mt-3 text-muted text-pretty">{s.body}</p>
              <dl className="mt-6 grid gap-2 border-t border-line pt-4 text-sm">
                <div>
                  <dt className="font-mono text-xs tracking-wide text-faint uppercase">Ideal for</dt>
                  <dd className="text-muted">{s.ideal}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="sr-only">Timeline and price</dt>
                  <dd className="text-muted">{s.timeline}</dd>
                  <dd className="font-mono text-phosphor">{s.from}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
