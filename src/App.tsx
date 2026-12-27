import { useRef } from "react";
import Home from "./components/Home";
import About from "./components/About";
import SkillsSection from "./components/SkillsSection";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import Navbar, { type NavbarHandle } from "./components/Navbar";
import BackgroundArtCanvas from "./components/BackgroundArtCanvas";
import SectionTimeline from "./components/SectionTimeline";
import {
  applyHomeReducedMotion,
  createHomeTimeline,
} from "./timelines/homeTimeline";
import {
  applyAboutReducedMotion,
  createAboutTimeline,
} from "./timelines/aboutTimeline";
import {
  applySkillsDeckReducedMotion,
  createSkillsDeckTimeline,
} from "./timelines/skillsDeckTimeline";
import {
  applyExperienceReducedMotion,
  createExperienceTimeline,
} from "./timelines/experienceTimeline";
import {
  applyProjectsReducedMotion,
  createProjectsTimeline,
} from "./timelines/projectsTimeline";
import {
  applyContactReducedMotion,
  createContactTimeline,
} from "./timelines/contactTimeline";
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

      {/* Fixed Full-App Interactive Algorithmic Art Layer (Drafted Currents) */}
      <BackgroundArtCanvas />

      <Navbar ref={navbarRef} brandAccentColor={HERO_ACCENT} />

      <main className="relative z-10 w-full">
        <SectionTimeline
          className="relative z-20"
          timeline={createHomeTimeline}
          onReducedMotion={applyHomeReducedMotion}
        >
          <Home navbarRef={navbarRef} accentColor={HERO_ACCENT} />
        </SectionTimeline>
        <SectionTimeline
          className="relative z-10 motion-safe:-mt-[100vh]"
          timeline={createAboutTimeline}
          onReducedMotion={applyAboutReducedMotion}
        >
          <About />
        </SectionTimeline>
        <SectionTimeline
          timeline={createSkillsDeckTimeline}
          onReducedMotion={applySkillsDeckReducedMotion}
        >
          <SkillsSection />
        </SectionTimeline>
        <SectionTimeline
          timeline={createExperienceTimeline}
          onReducedMotion={applyExperienceReducedMotion}
        >
          <Experience />
        </SectionTimeline>
        <SectionTimeline
          timeline={createProjectsTimeline}
          onReducedMotion={applyProjectsReducedMotion}
        >
          <Projects />
        </SectionTimeline>
        <SectionTimeline
          timeline={createContactTimeline}
          onReducedMotion={applyContactReducedMotion}
        >
          <Contact />
        </SectionTimeline>
      </main>
    </div>
  );
}
