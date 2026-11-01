import Link from "next/link";
import { profile } from "@/content/profile";
import { BookingLink } from "./BookingLink";

const links = [
  ["Work", "/#work"],
  ["Services", "/#services"],
  ["Process", "/#process"],
  ["FAQ", "/#faq"],
  ["Contact", "/#contact"],
] as const;

export function Nav() {
  return (
    <header className="site-nav fixed inset-x-0 top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md transition-opacity duration-300">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 md:px-8">
        <Link href="/" className="font-mono text-sm tracking-[0.18em] uppercase">
          <span className="text-phosphor">K</span>aran Bhandari
          <span className="sr-only">, home</span>
        </Link>
        <ul className="hidden items-center gap-7 text-sm text-muted md:flex">
          {links.map(([label, href]) => (
            <li key={href}>
              <Link href={href} className="transition-colors hover:text-phosphor">
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <BookingLink className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-5 text-sm transition-colors hover:border-phosphor hover:text-phosphor">
          {profile.bookingUrl ? "Book a call" : "Let's talk"}
        </BookingLink>
      </nav>
    </header>
  );
}
