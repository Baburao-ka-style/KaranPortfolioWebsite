import { LandingStage } from "@/components/landing/LandingStage";
import { About } from "@/components/site/About";
import { CircuitDivider } from "@/components/site/CircuitDivider";
import { Contact } from "@/components/site/Contact";
import { EveryScreen } from "@/components/site/EveryScreen";
import { Faq } from "@/components/site/Faq";
import { Footer } from "@/components/site/Footer";
import { Hero } from "@/components/site/Hero";
import { Nav } from "@/components/site/Nav";
import { Process } from "@/components/site/Process";
import { Services } from "@/components/site/Services";
import { Work } from "@/components/site/Work";

export default function Home() {
  return (
    <>
      <a
        href="#work"
        className="sr-only z-50 rounded-md bg-phosphor px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Nav />
      <section className="landing" aria-label="Introduction">
        <div className="landing-stage">
          <LandingStage />
          <Hero />
        </div>
      </section>
      <main id="main" className="glyph-field">
        <Work />
        <CircuitDivider />
        <EveryScreen />
        <CircuitDivider flip />
        <Services />
        <CircuitDivider />
        <Process />
        <CircuitDivider flip />
        <About />
        <CircuitDivider />
        <Faq />
        <CircuitDivider flip />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
