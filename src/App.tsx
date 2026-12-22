import { useRef } from "react";
import Home from "./components/Home";
import About from "./components/About";
import Projects from "./components/Projects";
import Skills from "./components/Skills";
import Experience from "./components/Experience";
import Contact from "./components/Contact";
import Navbar, { type NavbarHandle } from "./components/Navbar";
import SectionTimeline from "./components/SectionTimeline";
import {
  applyExperienceReducedMotion,
  createExperienceTimeline,
} from "./timelines/experienceTimeline";
import type { AccentColor } from "./components/LetterRevealHeading";

const HERO_ACCENT: AccentColor = "pink";

export default function App() {
  const navbarRef = useRef<NavbarHandle>(null);

  return (
    <div className="relative min-h-screen w-full text-foreground">
      {/* Fixed Studio Archival Paper Backdrop (Dot Grid + Warm Vignette + Subtle Grain) */}
      <div
        aria-hidden="true"
        className="studio-paper-bg fixed inset-0 z-0 pointer-events-none"
      >
        <div className="studio-paper-grain absolute inset-0" />
      </div>

      <Navbar ref={navbarRef} brandAccentColor={HERO_ACCENT} />

      <main className="relative z-10 w-full">
        <Home navbarRef={navbarRef} accentColor={HERO_ACCENT} />
        <About />
        <Projects />
        <Skills />
        <SectionTimeline
          timeline={createExperienceTimeline}
          onReducedMotion={applyExperienceReducedMotion}
        >
          <Experience />
        </SectionTimeline>
        <Contact />
      </main>
    </div>
  );
}
