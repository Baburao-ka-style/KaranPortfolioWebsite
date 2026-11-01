import type { Metadata } from "next";
import { Contact } from "@/components/site/Contact";
import { Footer } from "@/components/site/Footer";
import { Nav } from "@/components/site/Nav";

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell me about your project. I reply within 24 hours on weekdays.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <Nav />
      <main id="main" className="pt-16">
        <Contact headingLevel="h1" />
      </main>
      <Footer />
    </>
  );
}
