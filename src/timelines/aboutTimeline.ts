import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SectionTimelineResult } from "../components/SectionTimeline";

gsap.registerPlugin(ScrollTrigger);

/**
 * Standalone GSAP timeline for the About section.
 *
 * Choreography:
 * 1. On entering #about, the giant centered "About Me" springs in letter-by-letter
 *    from the right (About in ink, Me in orange).
 * 2. While #about is pinned, scrolling smoothly docks "About Me" up to the top-left
 *    header rail (matching Work Experience) and brings the large editorial About Me
 *    description into view with a smooth word-by-word illumination reveal.
 */
export function createAboutTimeline(
  scopeEl: HTMLElement
): SectionTimelineResult {
  const section = scopeEl.querySelector<HTMLElement>("[data-about-section]");
  const titleStage = scopeEl.querySelector<HTMLElement>(
    "[data-about-title-stage]"
  );
  const titleTarget = scopeEl.querySelector<HTMLElement>(
    "[data-about-title-target]"
  );
  const letters = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-about-letter]")
  );
  const descriptionWrap = scopeEl.querySelector<HTMLElement>(
    "[data-about-description]"
  );
  const descWords = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-about-desc-word]")
  );

  if (!section || !titleStage || letters.length === 0) return;

  // Initial states
  gsap.set(letters, { x: 96, opacity: 0, rotation: 5 });
  if (descriptionWrap) {
    gsap.set(descriptionWrap, { opacity: 0, y: 42 });
  }
  if (descWords.length > 0) {
    gsap.set(descWords, { opacity: 0.16 });
  }

  // 1. Entrance Spring for "About Me" as #about enters the viewport
  const entryTl = gsap.timeline({ paused: true });

  entryTl.to(
    letters,
    {
      opacity: 1,
      duration: 0.22,
      stagger: 0.045,
      ease: "power2.out",
    },
    0
  );

  entryTl.to(
    letters,
    {
      x: 0,
      rotation: 0,
      duration: 0.92,
      stagger: 0.045,
      ease: "elastic.out(1, 0.56)",
      clearProps: "transform",
    },
    0
  );

  ScrollTrigger.create({
    id: "about-entry-reveal",
    trigger: section,
    start: "top 55%",
    onEnter: () => {
      entryTl.timeScale(1).play();
    },
    onEnterBack: () => {
      entryTl.timeScale(1).play();
    },
    onLeaveBack: () => {
      entryTl.timeScale(1.6).reverse();
    },
  });

  // Compute exact transform to dock centered "About Me" onto top-left header target
  const getDockTransform = () => {
    if (!titleTarget) return { x: 0, y: 0, scale: 1 };

    const stageRect = titleStage.getBoundingClientRect();
    const targetRect = titleTarget.getBoundingClientRect();
    const headingEl = titleStage.querySelector("h2");

    if (!stageRect.width || !targetRect.width) {
      return { x: 0, y: 0, scale: 1 };
    }

    const fromSize = headingEl
      ? parseFloat(getComputedStyle(headingEl).fontSize)
      : stageRect.height;
    const toSize = parseFloat(getComputedStyle(titleTarget).fontSize);
    const scale =
      fromSize > 0 && toSize > 0
        ? toSize / fromSize
        : targetRect.width / stageRect.width;

    const stageCenterX = stageRect.left + stageRect.width / 2;
    const stageCenterY = stageRect.top + stageRect.height / 2;
    const targetCenterX = targetRect.left + targetRect.width / 2;
    const targetCenterY = targetRect.top + targetRect.height / 2;

    return {
      x: targetCenterX - stageCenterX,
      y: targetCenterY - stageCenterY,
      scale,
    };
  };

  // 2. Pinned Scroll Timeline: dock "About Me" to top-left -> reveal large description
  const tl = gsap.timeline({
    scrollTrigger: {
      id: "about-section-timeline",
      trigger: section,
      pin: section,
      start: "top top",
      end: () => `+=${Math.round(window.innerHeight * 1.45)}`,
      scrub: 0.75,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onRefreshInit: () => {
        gsap.set(titleStage, { clearProps: "transform" });
      },
    },
  });

  // Brief hold on big centered "About Me" before docking up-left
  tl.to({}, { duration: 0.14 }, 0);

  // Glide "About Me" smoothly to the top-left header slot
  tl.to(
    titleStage,
    {
      x: () => getDockTransform().x,
      y: () => getDockTransform().y,
      scale: () => getDockTransform().scale,
      duration: 0.55,
      ease: "power2.inOut",
      force3D: false,
    },
    0.14
  );

  // Lift the large editorial description smoothly into view
  if (descriptionWrap) {
    tl.to(
      descriptionWrap,
      {
        opacity: 1,
        y: 0,
        duration: 0.42,
        ease: "power3.out",
      },
      0.46
    );
  }

  // Illuminate words sequentially from soft ink to full crisp ink as you read
  if (descWords.length > 0) {
    tl.to(
      descWords,
      {
        opacity: 1,
        duration: 0.25,
        stagger: { each: 0.018 },
        ease: "power1.out",
      },
      0.56
    );
  }

  // Comfortable reading pause at the end before unpinning to #projects
  tl.to({}, { duration: 0.35 });

  return tl;
}

/**
 * Fallback for prefers-reduced-motion: keeps About Me title at top-left and description visible.
 */
export function applyAboutReducedMotion(scopeEl: HTMLElement): void {
  const titleStage = scopeEl.querySelector<HTMLElement>(
    "[data-about-title-stage]"
  );
  const titleTarget = scopeEl.querySelector<HTMLElement>(
    "[data-about-title-target]"
  );
  if (titleStage && titleTarget) {
    gsap.set(titleStage, { opacity: 0 });
    gsap.set(titleTarget.parentElement, { opacity: 1 });
  }
  gsap.set(
    scopeEl.querySelectorAll(
      "[data-about-letter], [data-about-description], [data-about-desc-word]"
    ),
    { opacity: 1, x: 0, y: 0, rotation: 0 }
  );
}
