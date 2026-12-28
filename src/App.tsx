import { useRef } from "react";
import Home from "./components/Home";
import About from "./components/About";
import SkillsSection from "./components/SkillsSection";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import Navbar, { type NavbarHandle } from "./components/Navbar";
import BackgroundArtCanvas from "./components/BackgroundArtCanvas";
import type { AccentColor } from "./components/LetterRevealHeading";

const HERO_ACCENT: AccentColor = "pink";

export default function App() {
  const navbarRef = useRef<NavbarHandle>(null);

  return (
    <div className="relative min-h-screen w-full text-foreground">
      {/* Fixed Studio Archival Paper Backdrop (Warm Vignette + Subtle Grain) */}
      <div
        aria-hidden="true"
        className="studio-paper-bg fixed inset-0 z-0 pointer-events-none"
      >
        <div className="studio-paper-grain absolute inset-0" />
      </div>

      {/* Fixed Full-App Interactive Algorithmic Art Layer (Elastic Flux 2D Canvas) */}
      <BackgroundArtCanvas />

      <Navbar ref={navbarRef} brandAccentColor={HERO_ACCENT} />

      <main className="relative z-10 w-full">
        <Home navbarRef={navbarRef} accentColor={HERO_ACCENT} />
        <About />
        <SkillsSection />
        <Experience />
        <Projects />
        <Contact />
      </main>
    </div>
  );
}
