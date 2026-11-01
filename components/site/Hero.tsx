import { hero, profile } from "@/content/profile";
import { BookingLink } from "./BookingLink";

// The hero the landing journey hands off to. It is plain server-rendered HTML, so it is the
// first thing painted for anyone who skips the journey, and what search engines read.
export function Hero() {
  return (
    <div className="landing-hero relative z-10 flex min-h-dvh items-center">
      <div className="mx-auto w-full max-w-6xl px-4 pt-24 pb-16 md:px-8">
        <p className="mb-6 font-mono text-xs tracking-[0.2em] text-phosphor uppercase">{hero.eyebrow}</p>
        <h1 tabIndex={-1} className="max-w-4xl outline-none text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl md:text-7xl">
          {hero.headline}
        </h1>
        <p className="mt-7 max-w-2xl text-lg text-muted text-pretty md:text-xl">{hero.sub}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <a
            href={hero.primaryCta.href}
            className="inline-flex min-h-12 items-center rounded-full bg-phosphor px-7 font-medium text-bg transition-[filter] hover:brightness-110"
          >
            {hero.primaryCta.label}
          </a>
          <BookingLink className="inline-flex min-h-12 items-center rounded-full border border-line-strong px-7 font-medium transition-colors hover:border-phosphor hover:text-phosphor">
            {hero.secondaryCta.label}
          </BookingLink>
        </div>
        <p className="mt-4 max-w-xl text-sm text-faint">{hero.microcopy}</p>
        <ul className="mt-14 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-6 font-mono text-xs tracking-wide text-muted uppercase">
          {hero.proof.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-phosphor" />
              {item}
            </li>
          ))}
        </ul>
        <p className="sr-only">
          {profile.name}, {profile.role}
        </p>
      </div>
    </div>
  );
}
