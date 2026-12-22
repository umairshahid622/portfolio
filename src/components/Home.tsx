import { useRef, type RefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import LetterRevealHeading, {
  type AccentColor,
  type LetterRevealHeadingHandle,
} from "./LetterRevealHeading";
import AppButton from "./AppButton";
import type { NavbarHandle } from "./Navbar";

gsap.registerPlugin(useGSAP);

export interface HomeProps {
  navbarRef: RefObject<NavbarHandle | null>;
  accentColor?: AccentColor;
}

export default function Home({ navbarRef, accentColor = "purple" }: HomeProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageHeadingWrapRef = useRef<HTMLDivElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<LetterRevealHeadingHandle>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const headingHandle = headingRef.current;
        const stageWrap = stageHeadingWrapRef.current;
        const heroContent = heroContentRef.current;
        const navbarHandle = navbarRef.current;
        const navBrand = navbarHandle?.getBrandElement();
        if (
          !headingHandle ||
          !stageWrap ||
          !heroContent ||
          !navbarHandle ||
          !navBrand
        ) {
          return;
        }

        const headingEl = headingHandle.getElement();
        if (!headingEl) return;

        // Compute exact sub-pixel delta & typographic scale from the inner text spans
        // so the gliding heading lands bit-for-bit over the Navbar brand with zero shift
        const getTargetTransform = () => {
          const fromTextEl =
            headingEl.querySelector<HTMLElement>('[data-reveal-text="true"]') ??
            headingEl;
          const toTextEl =
            navBrand.querySelector<HTMLElement>('[data-brand-text="true"]') ??
            navBrand;

          const wrapRect = stageWrap.getBoundingClientRect();
          const fromRect = fromTextEl.getBoundingClientRect();
          const toRect = toTextEl.getBoundingClientRect();

          if (!fromRect.width || !toRect.width) {
            return { x: 0, y: 0, scale: 1 };
          }

          const fromFontSize = parseFloat(getComputedStyle(headingEl).fontSize);
          const toFontSize = parseFloat(getComputedStyle(navBrand).fontSize);
          const scale =
            fromFontSize > 0 && toFontSize > 0
              ? toFontSize / fromFontSize
              : toRect.width / fromRect.width;

          const wrapCenterX = wrapRect.left + wrapRect.width / 2;
          const wrapCenterY = wrapRect.top + wrapRect.height / 2;

          const textOffsetX =
            fromRect.left + fromRect.width / 2 - wrapCenterX;
          const textOffsetY =
            fromRect.top + fromRect.height / 2 - wrapCenterY;

          const toCenterX = toRect.left + toRect.width / 2;
          const toCenterY = toRect.top + toRect.height / 2;

          return {
            x: toCenterX - wrapCenterX - scale * textOffsetX,
            y: toCenterY - wrapCenterY - scale * textOffsetY,
            scale,
          };
        };

        const nameWords = heroContent.querySelectorAll(".hero-name-word");
        const designation = heroContent.querySelector(".hero-designation");
        const actions = heroContent.querySelectorAll(".hero-action");

        gsap.set(heroContent, { pointerEvents: "none" });
        gsap.set(nameWords, { yPercent: 115, opacity: 0 });
        if (designation) gsap.set(designation, { y: 18, opacity: 0 });
        gsap.set(actions, { y: 16, opacity: 0 });

        // Synced Master Timeline:
        // 1. Nested LetterRevealHeading timeline (letter reveal + select sweep + left un-reveal)
        // 2. Smooth glide of "Portfolio." directly to the Navbar brand slot in App.tsx
        // 3. Flicker-free handoff + nested Navbar reveal + Home hero content reveal
        const master = gsap.timeline();

        master.add(headingHandle.createTimeline(), 0);

        master.to(
          stageWrap,
          {
            x: () => getTargetTransform().x,
            y: () => getTargetTransform().y,
            scale: () => getTargetTransform().scale,
            duration: 0.9,
            ease: "expo.inOut",
            force3D: false,
          },
          "+=0.05"
        );

        master.set(navBrand, { opacity: 1 });
        master.to(stageWrap, {
          opacity: 0,
          duration: 0.08,
          ease: "none",
          onComplete: () => {
            gsap.set(stageWrap, { pointerEvents: "none" });
          },
        });

        master.add(navbarHandle.createRevealTimeline(), "-=0.18");

        // Reveal Name -> Designation -> CTA buttons right as the Navbar settles
        master.set(heroContent, { pointerEvents: "auto" }, "<+=0.06");

        master.to(
          nameWords,
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.78,
            stagger: 0.09,
            ease: "expo.out",
            clearProps: "transform",
          },
          "<"
        );

        if (designation) {
          master.to(
            designation,
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              ease: "power3.out",
              clearProps: "transform",
            },
            "-=0.45"
          );
        }

        master.to(
          actions,
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform",
          },
          "-=0.32"
        );
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        if (stageHeadingWrapRef.current) {
          gsap.set(stageHeadingWrapRef.current, {
            opacity: 0,
            pointerEvents: "none",
          });
        }
        if (heroContentRef.current) {
          gsap.set(heroContentRef.current, { pointerEvents: "auto" });
          gsap.set(
            heroContentRef.current.querySelectorAll(
              ".hero-name-word, .hero-designation, .hero-action"
            ),
            { opacity: 1, y: 0, yPercent: 0 }
          );
        }
        navbarRef.current?.revealImmediate();
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative h-screen w-full bg-transparent text-foreground flex items-center justify-center px-6 overflow-x-clip"
    >
      {/* Intro "Portfolio." Stage Overlay (glides directly into Navbar brand slot) */}
      <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center px-6 select-none">
        <div
          ref={stageHeadingWrapRef}
          className="will-change-transform flex items-center justify-center"
        >
          <LetterRevealHeading
            ref={headingRef}
            text="Portfolio."
            accentColor={accentColor}
            autoPlay={false}
            className="font-display font-normal text-[clamp(3.75rem,13vw,13rem)] tracking-[0.02em] leading-none"
          />
        </div>
      </div>

      {/* Main Hero Identity & Actions */}
      <div
        ref={heroContentRef}
        className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center text-center"
      >
        <h1 className="font-display font-normal text-[clamp(3.25rem,8.5vw,7.5rem)] tracking-[0.02em] leading-[0.98] text-foreground flex flex-wrap items-baseline justify-center gap-x-[0.28em]">
          <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em]">
            <span className="hero-name-word inline-block will-change-transform">
              Umair
            </span>
          </span>
          <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em]">
            <span className="hero-name-word inline-block will-change-transform">
              Shahid
            </span>
          </span>
        </h1>

        <p className="hero-designation font-body mt-4 sm:mt-5 text-base sm:text-xl md:text-2xl font-semibold tracking-[-0.01em] text-foreground/75">
          Full-Stack &amp; Mobile Engineer
        </p>

        <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-4 font-rubik">
          <div className="hero-action">
            <AppButton href="#contact" variant="primary" size="lg">
              Contact Me
            </AppButton>
          </div>
          <div className="hero-action">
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
    </section>
  );
}
