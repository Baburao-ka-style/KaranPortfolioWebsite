import { about } from "@/content/profile";
import { SectionHeading } from "./SectionHeading";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-16 py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <SectionHeading index="05" label="About" titleId="about-title" title={about.philosophyTitle} />
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div className="space-y-6 text-lg text-pretty">
            <p>{about.bio}</p>
            <p className="text-muted">{about.philosophy}</p>
            <ul className="grid gap-3 pt-4 text-base sm:grid-cols-2">
              {about.principles.map((p) => (
                <li key={p.title} className="border-l border-line-strong pl-4">
                  <p className="font-medium">{p.title}</p>
                  <p className="mt-1 text-sm text-muted">{p.body}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="hud-corners border border-line bg-raised/60 p-6 md:p-8">
            <p className="font-mono text-xs tracking-[0.18em] text-phosphor uppercase">Working with me</p>
            <ul className="mt-5 grid gap-5">
              {about.promises.map((p) => (
                <li key={p.title}>
                  <p className="font-medium">{p.title}</p>
                  <p className="text-muted">{p.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
