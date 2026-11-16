import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingLink } from "@/components/site/BookingLink";
import { DevicePair, Monitor, Phone } from "@/components/site/DeviceFrame";
import { Footer } from "@/components/site/Footer";
import { Nav } from "@/components/site/Nav";
import { ProjectPoster } from "@/components/site/ProjectPoster";
import { getProject, projects } from "@/content/projects";

export function generateStaticParams() {
  return projects.filter((p) => p.caseStudy).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project?.caseStudy) return {};
  return {
    title: `${project.name}: ${project.kind} Case Study`,
    description: project.card,
    alternates: { canonical: `/work/${project.slug}` },
  };
}

export default async function CaseStudy({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p?.caseStudy) notFound();

  return (
    <>
      <Nav />
      <main id="main" className="pt-16">
        <article>
          <header className="mx-auto max-w-6xl px-4 pt-16 pb-12 md:px-8 md:pt-24">
            <Link href="/#work" className="font-mono text-xs tracking-[0.16em] text-muted uppercase hover:text-phosphor">
              <span aria-hidden="true">←</span> All work
            </Link>
            <p className="mt-8 font-mono text-xs tracking-[0.16em] text-faint uppercase">
              <span className="text-phosphor">PROJECT_{p.index}</span>
              {p.shipped && ` · ${p.shipped}`}
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-6xl">{p.name}</h1>
            <p className="mt-4 max-w-3xl text-xl text-muted text-pretty">{p.card}</p>
          </header>

          <div className="mx-auto max-w-5xl px-4 md:px-8">
            <DevicePair
              desktop={
                <Monitor
                  src={p.desktopShot}
                  alt={`${p.name} on a desktop screen`}
                  fallback={p.poster && <ProjectPoster poster={p.poster} device="desktop" />}
                />
              }
              mobile={p.mobileShot && <Phone src={p.mobileShot} alt={`${p.name} on a phone`} fallback={null} />}
            />
          </div>

          <div className="mx-auto grid max-w-6xl gap-16 px-4 py-20 md:px-8 lg:grid-cols-[280px_1fr]">
            <aside>
              <dl className="hud-corners grid gap-4 border border-line bg-raised/60 p-6 text-sm lg:sticky lg:top-24">
                {[
                  ["Client", p.client],
                  ["My role", p.role],
                  ["Timeline", p.timeline],
                  ["Status", p.status],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-mono text-xs tracking-wide text-faint uppercase">{k}</dt>
                    <dd className="mt-1 text-muted">{v}</dd>
                  </div>
                ))}
                {p.liveUrl && (
                  <div>
                    <dt className="font-mono text-xs tracking-wide text-faint uppercase">Live site</dt>
                    <dd className="mt-1">
                      <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="text-phosphor hover:underline">
                        {p.liveUrl.replace("https://", "")}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            </aside>

            <div className="grid gap-16">
              <section aria-labelledby="problem">
                <h2 id="problem" className="font-mono text-xs tracking-[0.18em] text-phosphor uppercase">The problem</h2>
                <p className="mt-4 text-xl text-pretty">{p.problem}</p>
              </section>

              <section aria-labelledby="solution">
                <h2 id="solution" className="font-mono text-xs tracking-[0.18em] text-phosphor uppercase">The technical solution</h2>
                <ul className="mt-6 grid gap-6">
                  {p.solution.map((s) => (
                    <li key={s.title} className="border-l border-line-strong pl-5">
                      <h3 className="text-lg font-semibold">{s.title}</h3>
                      <p className="mt-1 text-muted text-pretty">{s.body}</p>
                    </li>
                  ))}
                </ul>
              </section>

              <section aria-labelledby="stack">
                <h2 id="stack" className="font-mono text-xs tracking-[0.18em] text-phosphor uppercase">Tech stack</h2>
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead className="font-mono text-xs tracking-wide text-faint uppercase">
                      <tr className="border-b border-line">
                        <th scope="col" className="py-3 pr-4 font-normal">Layer</th>
                        <th scope="col" className="py-3 pr-4 font-normal">Tools</th>
                        <th scope="col" className="py-3 font-normal">Why</th>
                      </tr>
                    </thead>
                    <tbody>
                      {p.stack.map((row) => (
                        <tr key={row.layer} className="border-b border-line align-top">
                          <th scope="row" className="py-3 pr-4 font-medium">{row.layer}</th>
                          <td className="py-3 pr-4 text-muted">{row.tools}</td>
                          <td className="py-3 text-muted">{row.why}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section aria-labelledby="delivered">
                <h2 id="delivered" className="font-mono text-xs tracking-[0.18em] text-phosphor uppercase">Delivered</h2>
                <ul className="mt-6 grid gap-3">
                  {p.delivered.map((d) => (
                    <li key={d} className="flex gap-3 text-lg">
                      <span aria-hidden="true" className="text-phosphor">›</span>
                      {d}
                    </li>
                  ))}
                </ul>
              </section>

              <div className="flex flex-wrap gap-3 border-t border-line pt-10">
                <BookingLink className="inline-flex min-h-12 items-center rounded-full bg-phosphor px-7 font-medium text-bg hover:brightness-110">
                  Talk about a similar project
                </BookingLink>
                <Link href="/#work" className="inline-flex min-h-12 items-center rounded-full border border-line-strong px-7 font-medium hover:border-phosphor hover:text-phosphor">
                  See all projects
                </Link>
              </div>
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
