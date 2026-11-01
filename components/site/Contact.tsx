import { profile } from "@/content/profile";
import { BookingLink } from "./BookingLink";
import { ContactForm } from "./ContactForm";
import { DecodeText } from "./DecodeText";
import { TimeOverlap } from "./TimeOverlap";

export function Contact({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  return (
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-16 py-24 md:py-32">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 md:px-8 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div>
          <p className="mb-4 font-mono text-xs tracking-[0.2em] text-phosphor uppercase">
            <span className="text-faint">{"// 07"}</span> Contact
          </p>
          <DecodeText
            as={headingLevel}
            id="contact-title"
            text="Let's build something that works for your business."
            className="block text-3xl leading-tight font-semibold tracking-tight text-balance md:text-5xl"
          />
          <p className="mt-5 text-lg text-muted">Tell me what you need. I reply within 24 hours on weekdays, usually sooner.</p>
          <TimeOverlap className="mt-6 font-mono text-sm text-muted" />
          <ol className="mt-10 grid gap-4">
            <li className="border-l border-line-strong pl-4">
              <p className="font-mono text-xs tracking-wide text-faint uppercase">01</p>
              <BookingLink className="font-medium text-phosphor hover:underline">
                {profile.bookingUrl ? "Book a free 20-minute call" : "Ask for a free 20-minute call in the form"}
              </BookingLink>
            </li>
            <li className="border-l border-line-strong pl-4">
              <p className="font-mono text-xs tracking-wide text-faint uppercase">02</p>
              <p className="font-medium">Send a message using the form</p>
            </li>
            <li className="border-l border-line-strong pl-4">
              <p className="font-mono text-xs tracking-wide text-faint uppercase">03</p>
              <a href={`mailto:${profile.email}`} className="font-medium break-all text-phosphor hover:underline">
                {profile.email}
              </a>
            </li>
          </ol>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
