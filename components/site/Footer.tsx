import Link from "next/link";
import { profile } from "@/content/profile";
import { ReplayIntro } from "./ReplayIntro";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-[1fr_auto] md:px-8">
        <div>
          <p className="font-mono text-sm tracking-[0.18em] uppercase">
            <span className="text-phosphor">K</span>aran Bhandari · {profile.role}
          </p>
          <p className="mt-2 text-muted">Fast, custom websites for small businesses and agencies.</p>
          <nav aria-label="Footer" className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            {[
              ["Work", "/#work"],
              ["Services", "/#services"],
              ["Process", "/#process"],
              ["FAQ", "/#faq"],
              ["Contact", "/#contact"],
            ].map(([label, href]) => (
              <Link key={href} href={href} className="hover:text-phosphor">
                {label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            <a href={profile.github} target="_blank" rel="noopener noreferrer" className="hover:text-phosphor">
              GitHub<span className="sr-only"> (opens in a new tab)</span>
            </a>
            {profile.linkedin && (
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-phosphor">
                LinkedIn<span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            <a href={`mailto:${profile.email}`} className="hover:text-phosphor">
              Email
            </a>
          </div>
        </div>
        <div className="flex flex-col items-start gap-4 md:items-end">
          <ReplayIntro />
          <p className="text-sm text-faint">© 2026 Karan Bhandari. Built with Next.js, TypeScript and Tailwind CSS.</p>
        </div>
      </div>
    </footer>
  );
}
