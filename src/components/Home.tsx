import { useRef, type RefObject } from "react";
import LetterRevealHeading, {
  type AccentColor,
  type LetterRevealHeadingHandle,
} from "./LetterRevealHeading";
import AppButton from "./AppButton";
import type { NavbarHandle } from "./Navbar";
import HomeMotionWrapper from "../wrappers/HomeMotionWrapper";

const HERO_NAME_WORDS = ["Umair", "Shahid"] as const;

export interface HomeProps {
  navbarRef: RefObject<NavbarHandle | null>;
  accentColor?: AccentColor;
}

export default function Home({ navbarRef, accentColor = "purple" }: HomeProps) {
  const headingRef = useRef<LetterRevealHeadingHandle>(null);

  return (
    <HomeMotionWrapper navbarRef={navbarRef} headingRef={headingRef}>
      <section
        id="home"
        data-home-section
        className="relative h-screen w-full bg-transparent text-foreground flex items-center justify-center px-6 overflow-x-clip"
      >
        {/* Intro "Loading." -> scrambles into "Portfolio." while gliding into Navbar brand slot */}
        <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center px-6 select-none">
          <div
            data-home-intro-stage
            className="will-change-transform flex items-center justify-center"
          >
            <LetterRevealHeading
              ref={headingRef}
              text="Loading."
              accentColor={accentColor}
              autoPlay={false}
              className="font-display font-normal text-[clamp(3.75rem,13vw,13rem)] tracking-[0.02em] leading-none"
            />
          </div>
        </div>

        {/* Main Hero Identity & Actions (outer data-home-exit-* wrappers owned by homeTimeline.ts) */}
        <div
          data-home-hero-content
          className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center text-center"
        >
          <h1
            aria-label="Umair Shahid"
            className="font-display font-normal text-[clamp(3.25rem,8.5vw,7.5rem)] tracking-[0.02em] leading-[0.98] text-foreground flex flex-wrap items-baseline justify-center gap-x-[0.28em]"
          >
            {HERO_NAME_WORDS.map((word) => (
              <span
                key={word}
                aria-hidden="true"
                className="inline-flex items-baseline"
              >
                {Array.from(word).map((char, idx) => (
                  <span
                    key={`${word}-${idx}`}
                    data-home-exit-letter
                    className="inline-block will-change-transform"
                  >
                    <span className="hero-name-letter inline-block will-change-transform">
                      {char}
                    </span>
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <div
            data-home-exit-designation
            className="mt-4 sm:mt-5 will-change-transform"
          >
            <p className="hero-designation font-body text-base sm:text-xl md:text-2xl font-semibold tracking-[-0.01em] text-foreground/75 will-change-transform">
              Full-Stack &amp; Mobile Engineer
            </p>
          </div>

          <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-4 font-rubik">
            <div data-home-exit-action className="will-change-transform">
              <div className="hero-action will-change-transform">
                <AppButton href="#contact" variant="primary" size="lg">
                  Contact Me
                </AppButton>
              </div>
            </div>
            <div data-home-exit-action className="will-change-transform">
              <div className="hero-action will-change-transform">
                <AppButton
                  href="/Resume.pdf"
                  download="Umair_Shahid_Resume.pdf"
                  variant="outline"
                  size="lg"
                >
                  Download Resume
                </AppButton>
              </div>
            </div>
          </div>
        </div>
      </section>
    </HomeMotionWrapper>
  );
}
