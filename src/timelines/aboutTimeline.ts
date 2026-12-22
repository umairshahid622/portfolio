import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SectionTimelineResult } from "../components/SectionTimeline";

gsap.registerPlugin(ScrollTrigger);

/**
 * Standalone GSAP timeline for the About section.
 *
 * Choreography:
 * 1. On entering #about, only the giant "About" springs in dead-center of the viewport.
 * 2. While #about is pinned, scrolling glides "About" toward the top-left header rail
 *    and reveals orange "Me" beside it as it moves left -> then lifts and illuminates
 *    the large centered About Me description.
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
  const aboutWordEl = scopeEl.querySelector<HTMLElement>(
    '[data-about-word="about"]'
  );
  const aboutLetters = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-about-letter]")
  );
  const meLetters = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-about-me-letter]")
  );
  const descriptionWrap = scopeEl.querySelector<HTMLElement>(
    "[data-about-description]"
  );
  const descWords = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-about-desc-word]")
  );

  if (!section || !titleStage || aboutLetters.length === 0) return;

  // Measure both from the un-transformed DOM state (cached on init & ScrollTrigger refresh):
  // - initialCenterAboutX: shifts the full "About Me" box so "About" alone sits true dead-center
  // - dockX / dockY / dockScale: docks full "About Me" bit-for-bit onto the top-left target
  const computeMetrics = () => {
    const stageRect = titleStage.getBoundingClientRect();
    const headingEl = titleStage.querySelector("h2");
    const viewportCenterX = window.innerWidth / 2;

    let initialCenterAboutX = 0;
    if (aboutWordEl) {
      const aboutRect = aboutWordEl.getBoundingClientRect();
      const aboutCenterX = aboutRect.left + aboutRect.width / 2;
      initialCenterAboutX = viewportCenterX - aboutCenterX;
    }

    if (!titleTarget || !stageRect.width) {
      return { initialCenterAboutX, dockX: 0, dockY: 0, dockScale: 1 };
    }

    const targetRect = titleTarget.getBoundingClientRect();
    if (!targetRect.width) {
      return { initialCenterAboutX, dockX: 0, dockY: 0, dockScale: 1 };
    }

    const fromSize = headingEl
      ? parseFloat(getComputedStyle(headingEl).fontSize)
      : stageRect.height;
    const toSize = parseFloat(getComputedStyle(titleTarget).fontSize);
    const dockScale =
      fromSize > 0 && toSize > 0
        ? toSize / fromSize
        : targetRect.width / stageRect.width;

    const stageCenterX = stageRect.left + stageRect.width / 2;
    const stageCenterY = stageRect.top + stageRect.height / 2;
    const targetCenterX = targetRect.left + targetRect.width / 2;
    const targetCenterY = targetRect.top + targetRect.height / 2;

    return {
      initialCenterAboutX,
      dockX: targetCenterX - stageCenterX,
      dockY: targetCenterY - stageCenterY,
      dockScale,
    };
  };

  let cachedMetrics = { initialCenterAboutX: 0, dockX: 0, dockY: 0, dockScale: 1 };
  const recomputeMetrics = () => {
    gsap.set(titleStage, { clearProps: "transform" });
    cachedMetrics = computeMetrics();
  };

  recomputeMetrics();

  // Initial states: "About" centered & ready to spring in; orange "Me" hidden until glide left
  gsap.set(titleStage, { x: cachedMetrics.initialCenterAboutX, y: 0, scale: 1 });
  gsap.set(aboutLetters, { x: 96, opacity: 0, rotation: 5 });
  gsap.set(meLetters, { x: 42, opacity: 0, rotation: 6 });

  if (descriptionWrap) {
    gsap.set(descriptionWrap, { opacity: 0, y: 42 });
  }
  if (descWords.length > 0) {
    gsap.set(descWords, { opacity: 0.16 });
  }

  // 1. Entrance Spring for "About" alone as #about enters the viewport
  const entryTl = gsap.timeline({ paused: true });

  entryTl.to(
    aboutLetters,
    {
      opacity: 1,
      duration: 0.22,
      stagger: 0.045,
      ease: "power2.out",
    },
    0
  );

  entryTl.to(
    aboutLetters,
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

  // 2. Pinned Scroll Timeline:
  // "About" glides toward the top-left -> orange "Me" reveals beside it during the glide ->
  // large centered description lifts and illuminates word-by-word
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
        recomputeMetrics();
      },
    },
  });

  // Brief hold with "About" alone centered dead-middle
  tl.fromTo(
    titleStage,
    { x: () => cachedMetrics.initialCenterAboutX, y: 0, scale: 1 },
    {
      x: () => cachedMetrics.initialCenterAboutX,
      y: 0,
      scale: 1,
      duration: 0.14,
      ease: "none",
    },
    0
  );

  // Glide "About" smoothly toward the top-left header slot
  tl.to(
    titleStage,
    {
      x: () => cachedMetrics.dockX,
      y: () => cachedMetrics.dockY,
      scale: () => cachedMetrics.dockScale,
      duration: 0.55,
      ease: "power2.inOut",
      force3D: false,
    },
    0.14
  );

  // Reveal orange "Me" letter-by-letter while "About" moves toward the left side
  if (meLetters.length > 0) {
    tl.fromTo(
      meLetters,
      { x: 42, opacity: 0, rotation: 6 },
      {
        x: 0,
        opacity: 1,
        rotation: 0,
        duration: 0.34,
        stagger: 0.08,
        ease: "back.out(1.7)",
      },
      0.24
    );
  }

  // Lift the large centered editorial description into view
  if (descriptionWrap) {
    tl.to(
      descriptionWrap,
      {
        opacity: 1,
        y: 0,
        duration: 0.42,
        ease: "power3.out",
      },
      0.48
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
      0.58
    );
  }

  // Comfortable reading pause before unpinning to #projects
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
      "[data-about-letter], [data-about-me-letter], [data-about-description], [data-about-desc-word]"
    ),
    { opacity: 1, x: 0, y: 0, rotation: 0 }
  );
}
