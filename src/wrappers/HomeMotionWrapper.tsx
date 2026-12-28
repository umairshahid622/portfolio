import { useRef, type ReactNode, type RefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import SectionTimeline from "../components/SectionTimeline";
import type { LetterRevealHeadingHandle } from "../components/LetterRevealHeading";
import type { NavbarHandle } from "../components/Navbar";
import {
  applyHomeReducedMotion,
  createHomeTimeline,
} from "../timelines/homeTimeline";

gsap.registerPlugin(useGSAP, ScrambleTextPlugin);

export interface HomeMotionWrapperProps {
  navbarRef: RefObject<NavbarHandle | null>;
  headingRef: RefObject<LetterRevealHeadingHandle | null>;
  children: ReactNode;
}

/**
 * Isolated motion wrapper for Home:
 * - Hosts Home's scroll-exit timeline (createHomeTimeline) via SectionTimeline.
 * - Runs the intro master timeline ("Loading." -> "Portfolio." scramble/glide,
 *   page scroll lock/unlock, navbar reveal handoff, and hero spring-in).
 */
export default function HomeMotionWrapper({
  navbarRef,
  headingRef,
  children,
}: HomeMotionWrapperProps) {
  const introScopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const scope = introScopeRef.current;
      if (!scope) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const headingHandle = headingRef.current;
        const stageWrap = scope.querySelector<HTMLElement>(
          "[data-home-intro-stage]"
        );
        const heroContent = scope.querySelector<HTMLElement>(
          "[data-home-hero-content]"
        );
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

        // Lock page scrolling until the intro animation ("Loading." -> "Portfolio." + hero reveal) completes
        window.scrollTo({ top: 0, behavior: "instant" });
        const prevHtmlOverflow = document.documentElement.style.overflow;
        const prevBodyOverflow = document.body.style.overflow;
        let isScrollLocked = true;

        const preventScrollEvent = (event: Event) => {
          event.preventDefault();
        };
        const SCROLL_KEYS = new Set([
          " ",
          "ArrowUp",
          "ArrowDown",
          "PageUp",
          "PageDown",
          "Home",
          "End",
        ]);
        const preventScrollKey = (event: KeyboardEvent) => {
          if (SCROLL_KEYS.has(event.key)) {
            event.preventDefault();
          }
        };

        const unlockScroll = () => {
          if (!isScrollLocked) return;
          isScrollLocked = false;
          document.documentElement.style.overflow = prevHtmlOverflow;
          document.body.style.overflow = prevBodyOverflow;
          window.removeEventListener("wheel", preventScrollEvent);
          window.removeEventListener("touchmove", preventScrollEvent);
          window.removeEventListener("keydown", preventScrollKey);
        };

        document.documentElement.style.overflow = "hidden";
        document.body.style.overflow = "hidden";
        window.addEventListener("wheel", preventScrollEvent, { passive: false });
        window.addEventListener("touchmove", preventScrollEvent, {
          passive: false,
        });
        window.addEventListener("keydown", preventScrollKey);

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

        const nameLetters = heroContent.querySelectorAll(".hero-name-letter");
        const designation = heroContent.querySelector(".hero-designation");
        const actions = heroContent.querySelectorAll(".hero-action");

        gsap.set(heroContent, { pointerEvents: "none" });
        gsap.set(nameLetters, { x: 96, opacity: 0, rotation: 5 });
        if (designation) gsap.set(designation, { x: 80, opacity: 0 });
        gsap.set(actions, { x: 110, opacity: 0 });

        // Synced Master Timeline:
        // 1. Nested LetterRevealHeading timeline ("Loading." reveal + pink select sweep + left un-reveal)
        // 2. Smooth glide toward Navbar brand slot while scrambling "Loading" -> "Portfolio" (preserving pink dot)
        // 3. Flicker-free handoff + nested Navbar reveal + spring-from-right Hero reveal
        const wordEl =
          headingEl.querySelector<HTMLElement>('[data-reveal-word="true"]');
        const master = gsap.timeline({
          onComplete: unlockScroll,
        });

        master.add(headingHandle.createTimeline(), 0);

        master.addLabel("dockToNav", "+=0.05");

        master.to(
          stageWrap,
          {
            x: () => getTargetTransform().x,
            y: () => getTargetTransform().y,
            scale: () => getTargetTransform().scale,
            duration: 0.98,
            ease: "expo.inOut",
            force3D: false,
          },
          "dockToNav"
        );

        if (wordEl) {
          master.to(
            wordEl,
            {
              duration: 0.78,
              ease: "none",
              scrambleText: {
                text: "Portfolio",
                chars: "upperCase",
                speed: 0.45,
                revealDelay: 0.12,
              },
              onStart: () => {
                headingEl.setAttribute("aria-label", "Portfolio.");
              },
            },
            "dockToNav+=0.04"
          );
        }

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

        // Spring in Name letters, Designation, and Buttons from the right side
        master.addLabel("heroReveal", "<+=0.05");
        master.set(heroContent, { pointerEvents: "auto" }, "heroReveal");

        master.to(
          nameLetters,
          {
            opacity: 1,
            duration: 0.22,
            stagger: 0.032,
            ease: "power2.out",
          },
          "heroReveal"
        );
        master.to(
          nameLetters,
          {
            x: 0,
            rotation: 0,
            duration: 0.95,
            stagger: 0.032,
            ease: "elastic.out(1, 0.56)",
            clearProps: "transform",
          },
          "heroReveal"
        );

        if (designation) {
          master.to(
            designation,
            {
              opacity: 1,
              duration: 0.25,
              ease: "power2.out",
            },
            "heroReveal+=0.22"
          );
          master.to(
            designation,
            {
              x: 0,
              duration: 0.85,
              ease: "back.out(1.65)",
              clearProps: "transform",
            },
            "heroReveal+=0.22"
          );
        }

        master.to(
          actions,
          {
            opacity: 1,
            duration: 0.22,
            stagger: 0.1,
            ease: "power2.out",
          },
          "heroReveal+=0.32"
        );
        master.to(
          actions,
          {
            x: 0,
            duration: 0.95,
            stagger: 0.1,
            ease: "elastic.out(1, 0.54)",
            clearProps: "transform",
          },
          "heroReveal+=0.32"
        );

        return () => {
          unlockScroll();
        };
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        const stageWrap = scope.querySelector<HTMLElement>(
          "[data-home-intro-stage]"
        );
        const heroContent = scope.querySelector<HTMLElement>(
          "[data-home-hero-content]"
        );
        if (stageWrap) {
          gsap.set(stageWrap, { opacity: 0, pointerEvents: "none" });
        }
        if (heroContent) {
          gsap.set(heroContent, { pointerEvents: "auto" });
          gsap.set(
            heroContent.querySelectorAll(
              ".hero-name-letter, .hero-designation, .hero-action"
            ),
            { opacity: 1, x: 0, y: 0, rotation: 0 }
          );
        }
        navbarRef.current?.revealImmediate();
      });

      return () => mm.revert();
    },
    { scope: introScopeRef }
  );

  return (
    <SectionTimeline
      className="relative z-20"
      timeline={createHomeTimeline}
      onReducedMotion={applyHomeReducedMotion}
    >
      <div ref={introScopeRef} className="w-full">
        {children}
      </div>
    </SectionTimeline>
  );
}
