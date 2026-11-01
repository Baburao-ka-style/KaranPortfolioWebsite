import Link from "next/link";
import type { ReactNode } from "react";
import { profile } from "@/content/profile";

// Opens the booking page in a new tab once it exists; until then it points at the contact section.
export function BookingLink({ className, children }: { className?: string; children: ReactNode }) {
  if (profile.bookingUrl) {
    return (
      <a href={profile.bookingUrl} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link href="/#contact" className={className}>
      {children}
    </Link>
  );
}
