import Link from "next/link";
import { projects } from "@/content/projects";
import { DevicePair, Monitor, Phone } from "./DeviceFrame";
import { ProjectPoster } from "./ProjectPoster";
import { SectionHeading } from "./SectionHeading";

export function Work() {
  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-16 py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <SectionHeading index="01" label="Work" titleId="work-title" title="Projects" />
        <ul className="grid gap-20 md:gap-28">
          {projects.map((p, i) => (
            <li key={p.slug} className="grid items-center gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
              <div className={i % 2 ? "lg:order-2" : undefined}>
                <p className="font-mono text-xs tracking-[0.16em] text-faint uppercase">
                  <span className="text-phosphor">PROJECT_{p.index}</span> · {p.name}
                  {p.shipped && ` · ${p.shipped}`}
                </p>
                <h3 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
                  {p.name}
                </h3>
                <p className="mt-1 text-muted">{p.kind}</p>
                <p className="mt-5 text-lg text-pretty">{p.card}</p>
                <ul aria-label="Built with" className="mt-6 flex flex-wrap gap-2">
                  {p.tags.map((t) => (
                    <li key={t} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
                  {p.caseStudy && (
                    <Link href={`/work/${p.slug}`} className="inline-flex min-h-11 items-center gap-2 font-medium text-phosphor hover:underline">
                      Read the case study <span aria-hidden="true">→</span>
                    </Link>
                  )}
                  {p.liveUrl && (
                    <a
                      href={p.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-11 items-center gap-2 ${p.caseStudy ? "text-muted hover:text-ink" : "font-medium text-phosphor hover:underline"}`}
                    >
                      Visit the live site <span aria-hidden="true">↗</span>
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  )}
                </div>
              </div>
              <div className={i % 2 ? "lg:order-1" : undefined}>
                <DevicePair
                  desktop={
                    <Monitor
                      src={p.desktopShot}
                      alt={`${p.name} website on a desktop screen`}
                      fallback={p.poster && <ProjectPoster poster={p.poster} device="desktop" />}
                    />
                  }
                  mobile={p.mobileShot && <Phone src={p.mobileShot} alt={`${p.name} website on a phone`} fallback={null} />}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
