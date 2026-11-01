import Link from "next/link";
import { Nav } from "@/components/site/Nav";

export default function NotFound() {
  return (
    <>
      <Nav />
      <main id="main" className="glyph-field flex min-h-dvh items-center pt-16">
        <div className="mx-auto w-full max-w-6xl px-4 md:px-8">
          <p className="font-mono text-xs tracking-[0.2em] text-phosphor uppercase">Error 404 · No signal</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-balance md:text-6xl">
            This page isn&apos;t on any screen.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">The link may be old, or the address has a typo. These ones work:</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/#work" className="inline-flex min-h-12 items-center rounded-full bg-phosphor px-7 font-medium text-bg hover:brightness-110">
              See the work
            </Link>
            <Link href="/contact" className="inline-flex min-h-12 items-center rounded-full border border-line-strong px-7 font-medium hover:border-phosphor hover:text-phosphor">
              Get in touch
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
