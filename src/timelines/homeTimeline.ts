import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SectionTimelineResult } from "../components/SectionTimeline";

gsap.registerPlugin(ScrollTrigger);

/**
 * Standalone scroll-exit GSAP timeline for the Home section.
 *
 * Pins #home briefly as the user starts scrolling down and sweeps the hero
 * letters, designation, and buttons smoothly off to the left side—mirroring
 * their staggered entrance from the right—before releasing cleanly into #about.
 */
export function createHomeTimeline(scopeEl: HTMLElement): SectionTimelineResult {
  const section = scopeEl.querySelector<HTMLElement>("[data-home-section]");
  if (!section) return;

  const exitLetters = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-home-exit-letter]")
  );
  const exitDesignation = scopeEl.querySelector<HTMLElement>(
    "[data-home-exit-designation]"
  );
  const exitActions = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-home-exit-action]")
  );

  if (exitLetters.length === 0 && !exitDesignation && exitActions.length === 0) {
    return;
  }

  // Dedicated outer wrappers start neutral so Home's intro animation runs untouched
  gsap.set(section, { autoAlpha: 1 });
  gsap.set([...exitLetters, ...exitActions], {
    x: 0,
    opacity: 1,
    rotation: 0,
  });
  if (exitDesignation) {
    gsap.set(exitDesignation, { x: 0, opacity: 1 });
  }

  const tl = gsap.timeline({
    scrollTrigger: {
      id: "home-exit-timeline",
      trigger: section,
      pin: section,
      start: "top top",
      end: () => `+=${Math.round(window.innerHeight * 0.52)}`,
      scrub: 0.14,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onLeave: () => {
        // Guarantee Home never lingers behind About on fast wheel flicks
        gsap.set(section, { autoAlpha: 0 });
      },
      onEnterBack: () => {
        gsap.set(section, { autoAlpha: 1 });
      },
    },
  });

  // 1. Letters sweep out to the left side letter-by-letter (matching their right-side entrance)
  if (exitLetters.length > 0) {
    tl.to(
      exitLetters,
      {
        x: -140,
        rotation: -6,
        opacity: 0,
        duration: 0.52,
        stagger: 0.026,
        ease: "power2.in",
      },
      0
    );
  }

  // 2. Designation glides out to the left right behind the letters
  if (exitDesignation) {
    tl.to(
      exitDesignation,
      {
        x: -120,
        opacity: 0,
        duration: 0.45,
        ease: "power2.in",
      },
      0.16
    );
  }

  // 3. CTA buttons sweep out to the left in staggered pair
  if (exitActions.length > 0) {
    tl.to(
      exitActions,
      {
        x: -150,
        opacity: 0,
        duration: 0.46,
        stagger: 0.07,
        ease: "power2.in",
      },
      0.22
    );
  }

  // Small silent tail so Home finishes clearing cleanly before About enters
  tl.to({}, { duration: 0.1 });

  return tl;
}

/**
 * Fallback for prefers-reduced-motion: keeps Home exit wrappers static with no pinning.
 */
export function applyHomeReducedMotion(scopeEl: HTMLElement): void {
  const section = scopeEl.querySelector<HTMLElement>("[data-home-section]");
  if (section) gsap.set(section, { autoAlpha: 1 });
  gsap.set(
    scopeEl.querySelectorAll(
      "[data-home-exit-letter], [data-home-exit-designation], [data-home-exit-action]"
    ),
    { x: 0, opacity: 1, rotation: 0 }
  );
}
