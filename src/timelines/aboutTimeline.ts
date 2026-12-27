import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SectionTimelineResult } from "../components/SectionTimeline";

gsap.registerPlugin(ScrollTrigger);

/**
 * Standalone GSAP timeline for the About section.
 *
 * Choreography:
 * 1. On entering #about, only the giant "About" springs in dead-center of the viewport.
 * 2. While #about is pinned, scrolling glides "About" to the top-left header rail
 *    and reveals orange "Me" beside it.
 * 3. A precision semicircular dial rises into view and rotates smoothly through
 *    percentage stops (8% -> 14% -> 19% -> 21% -> 25%), locking onto 25% at 12 o'clock.
 * 4. The dial fades away while "25%" detaches from 12 o'clock and drifts directly
 *    into its exact inline position inside the centered About Me description as the
 *    rest of the description lifts and illuminates word-by-word.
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
  const dialStage = scopeEl.querySelector<HTMLElement>(
    "[data-about-dial-stage]"
  );
  const dialWheel = scopeEl.querySelector<SVGGElement>(
    "[data-about-dial-wheel]"
  );
  const dial25El = scopeEl.querySelector<SVGTextElement>("[data-dial-25]");
  const flyer25El = scopeEl.querySelector<HTMLElement>(
    "[data-about-25-flyer]"
  );
  const target25El = scopeEl.querySelector<HTMLElement>(
    "[data-about-25-target]"
  );
  const descriptionWrap = scopeEl.querySelector<HTMLElement>(
    "[data-about-description]"
  );
  const descWords = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-about-desc-word]")
  );
  const dialBlurNode = scopeEl.querySelector<SVGFEGaussianBlurElement>(
    "[data-about-dial-blur-node]"
  );
  const flyerBlurNode = scopeEl.querySelector<SVGFEGaussianBlurElement>(
    "[data-about-flyer-blur-node]"
  );

  if (!section || !titleStage || aboutLetters.length === 0) return;

  const rootStyles = getComputedStyle(document.documentElement);
  const orangeColor =
    rootStyles.getPropertyValue("--color-orange").trim() || "#ff6a00";
  const inkColor =
    rootStyles.getPropertyValue("--color-foreground").trim() || "#17140e";

  const computeMetrics = () => {
    const sectionRect = section.getBoundingClientRect();
    const stageRect = titleStage.getBoundingClientRect();
    const headingEl = titleStage.querySelector("h2");
    const viewportCenterX = window.innerWidth / 2;

    let initialCenterAboutX = 0;
    if (aboutWordEl) {
      const aboutRect = aboutWordEl.getBoundingClientRect();
      const aboutCenterX = aboutRect.left + aboutRect.width / 2;
      initialCenterAboutX = viewportCenterX - aboutCenterX;
    }

    let dockX = 0;
    let dockY = 0;
    let dockScale = 1;

    if (titleTarget && stageRect.width) {
      const targetRect = titleTarget.getBoundingClientRect();
      if (targetRect.width) {
        const fromSize = headingEl
          ? parseFloat(getComputedStyle(headingEl).fontSize)
          : stageRect.height;
        const toSize = parseFloat(getComputedStyle(titleTarget).fontSize);
        dockScale =
          fromSize > 0 && toSize > 0
            ? toSize / fromSize
            : targetRect.width / stageRect.width;

        const stageCenterX = stageRect.left + stageRect.width / 2;
        const stageCenterY = stageRect.top + stageRect.height / 2;
        const targetCenterX = targetRect.left + targetRect.width / 2;
        const targetCenterY = targetRect.top + targetRect.height / 2;

        dockX = targetCenterX - stageCenterX;
        dockY = targetCenterY - stageCenterY;
      }
    }

    // Measure exact 12 o'clock takeoff and inline description landing for the "25%" flyer
    let flyerStartX = 0;
    let flyerStartY = 0;
    let flyerStartScale = 1;
    let flyerEndX = 0;
    let flyerEndY = 0;

    if (dial25El && target25El && flyer25El) {
      const dial25Rect = dial25El.getBoundingClientRect();
      const target25Rect = target25El.getBoundingClientRect();
      const flyerRect = flyer25El.getBoundingClientRect();

      if (flyerRect.width > 0 && dial25Rect.width > 0 && target25Rect.width > 0) {
        flyerStartScale = dial25Rect.width / flyerRect.width;
        flyerStartX =
          dial25Rect.left -
          sectionRect.left +
          dial25Rect.width / 2 -
          flyerRect.width / 2;
        flyerStartY =
          dial25Rect.top -
          sectionRect.top +
          dial25Rect.height / 2 -
          flyerRect.height / 2;

        flyerEndX =
          target25Rect.left -
          sectionRect.left +
          target25Rect.width / 2 -
          flyerRect.width / 2;
        flyerEndY =
          target25Rect.top -
          sectionRect.top +
          target25Rect.height / 2 -
          flyerRect.height / 2;
      }
    }

    return {
      initialCenterAboutX,
      dockX,
      dockY,
      dockScale,
      flyerStartX,
      flyerStartY,
      flyerStartScale,
      flyerEndX,
      flyerEndY,
    };
  };

  let cachedMetrics = {
    initialCenterAboutX: 0,
    dockX: 0,
    dockY: 0,
    dockScale: 1,
    flyerStartX: 0,
    flyerStartY: 0,
    flyerStartScale: 1,
    flyerEndX: 0,
    flyerEndY: 0,
  };

  const recomputeMetrics = () => {
    // Clear transforms so every bounding box is measured from its exact resting layout
    gsap.set(titleStage, { clearProps: "transform" });
    if (dialStage) gsap.set(dialStage, { clearProps: "transform" });
    if (dialWheel) {
      gsap.set(dialWheel, { svgOrigin: "0 0", rotation: 0 });
    }
    if (descriptionWrap) gsap.set(descriptionWrap, { clearProps: "transform" });
    if (flyer25El) gsap.set(flyer25El, { clearProps: "transform" });

    cachedMetrics = computeMetrics();
  };

  recomputeMetrics();

  // Set initial resting states before scrolling through #about
  gsap.set(section, { autoAlpha: 0 });
  gsap.set(titleStage, {
    x: cachedMetrics.initialCenterAboutX,
    y: 0,
    scale: 1,
  });
  gsap.set(aboutLetters, { x: 96, opacity: 0, rotation: 5 });
  gsap.set(meLetters, { x: 42, opacity: 0, rotation: 6 });

  if (dialStage) {
    gsap.set(dialStage, { opacity: 0, y: 110, scale: 0.96 });
  }
  if (dialWheel) {
    gsap.set(dialWheel, { svgOrigin: "0 0", rotation: 80 });
  }
  if (dial25El) {
    gsap.set(dial25El, { fill: inkColor, opacity: 1 });
  }
  if (flyer25El) {
    gsap.set(flyer25El, {
      opacity: 0,
      x: cachedMetrics.flyerStartX,
      y: cachedMetrics.flyerStartY,
      scale: cachedMetrics.flyerStartScale,
      transformOrigin: "center center",
    });
  }
  if (target25El) {
    gsap.set(target25El, { opacity: 0 });
  }
  if (descriptionWrap) {
    gsap.set(descriptionWrap, { opacity: 0, y: 36 });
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

  const entryTrigger = ScrollTrigger.create({
    id: "about-entry-reveal",
    trigger: section,
    start: "top 2%",
    onEnter: () => {
      gsap.set(section, { autoAlpha: 1 });
      entryTl.timeScale(1).play();
    },
    onEnterBack: () => {
      gsap.set(section, { autoAlpha: 1 });
      entryTl.timeScale(1).play();
    },
    onLeaveBack: () => {
      // Hide instantly when scrolling back up into Home so ABOUT never peeks below the hero
      entryTl.pause(0);
      gsap.set(section, { autoAlpha: 0 });
    },
    onRefresh: (self) => {
      // Keep #about visible if the page reloads already scrolled past its start
      if (self.progress > 0 || self.isActive) {
        gsap.set(section, { autoAlpha: 1 });
        entryTl.progress(1);
      } else {
        entryTl.pause(0);
        gsap.set(section, { autoAlpha: 0 });
      }
    },
  });

  if (entryTrigger.progress > 0 || entryTrigger.isActive) {
    gsap.set(section, { autoAlpha: 1 });
    entryTl.progress(1);
  }

  // 2. Pinned Master Scroll Timeline for #about
  const tl = gsap.timeline({
    scrollTrigger: {
      id: "about-section-timeline",
      trigger: section,
      pin: section,
      start: "top top",
      end: () => `+=${Math.round(window.innerHeight * 2.75)}`,
      scrub: 0.75,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onRefreshInit: () => {
        recomputeMetrics();
      },
    },
  });

  // Beat 1: Brief hold with "About" dead-center -> glide to top-left & reveal orange "Me"
  tl.fromTo(
    titleStage,
    { x: () => cachedMetrics.initialCenterAboutX, y: 0, scale: 1 },
    {
      x: () => cachedMetrics.initialCenterAboutX,
      y: 0,
      scale: 1,
      duration: 0.12,
      ease: "none",
    },
    0
  );

  tl.to(
    titleStage,
    {
      x: () => cachedMetrics.dockX,
      y: () => cachedMetrics.dockY,
      scale: () => cachedMetrics.dockScale,
      duration: 0.48,
      ease: "power2.inOut",
      force3D: false,
    },
    0.12
  );

  if (meLetters.length > 0) {
    tl.fromTo(
      meLetters,
      { x: 42, opacity: 0, rotation: 6 },
      {
        x: 0,
        opacity: 1,
        rotation: 0,
        duration: 0.3,
        stagger: 0.07,
        ease: "back.out(1.7)",
      },
      0.22
    );
  }

  // Beat 2: Precision semicircular dial rises into view and rotates on scroll (8% -> 25%)
  if (dialStage) {
    tl.fromTo(
      dialStage,
      { opacity: 0, y: 110, scale: 0.96 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.3,
        ease: "power3.out",
      },
      0.42
    );
  }

  if (dialWheel) {
    tl.fromTo(
      dialWheel,
      { svgOrigin: "0 0", rotation: 80 },
      {
        svgOrigin: "0 0",
        rotation: 0,
        duration: 0.92,
        ease: "power2.inOut",
      },
      0.6
    );
  }

  // Highlight "25%" in crisp orange right as it locks onto the 12 o'clock pointer
  if (dial25El) {
    tl.to(
      dial25El,
      {
        fill: orangeColor,
        duration: 0.16,
        ease: "power2.out",
      },
      1.38
    );
  }

  // Brief detent hold with "25%" locked at 12 o'clock
  tl.to({}, { duration: 0.14 }, 1.52);

  // Beat 3: Seamless handoff at 12 o'clock -> dial dissolves -> "25%" drifts into description!
  const detachAt = 1.66;

  if (flyer25El && dial25El) {
    // Anchor flyer bit-for-bit over the dial's upright "25%" at detach moment
    tl.set(
      flyer25El,
      {
        x: () => cachedMetrics.flyerStartX,
        y: () => cachedMetrics.flyerStartY,
        scale: () => cachedMetrics.flyerStartScale,
        opacity: 1,
      },
      detachAt
    );
    tl.set(dial25El, { opacity: 0 }, detachAt);
  }

  // Fade out the dial smoothly downward while "25%" stays floating and drifts into place
  if (dialStage) {
    tl.to(
      dialStage,
      {
        opacity: 0,
        y: 52,
        scale: 0.96,
        duration: 0.36,
        ease: "power2.in",
      },
      detachAt + 0.02
    );
  }

  // Lift the About Me description to its exact resting y: 0 before "25%" lands
  if (descriptionWrap) {
    tl.to(
      descriptionWrap,
      {
        opacity: 1,
        y: 0,
        duration: 0.38,
        ease: "power3.out",
      },
      detachAt + 0.14
    );
  }

  // Drift "25%" smoothly from dial 12 o'clock directly into its exact inline slot
  const landAt = detachAt + 0.62;
  if (flyer25El) {
    tl.to(
      flyer25El,
      {
        x: () => cachedMetrics.flyerEndX,
        y: () => cachedMetrics.flyerEndY,
        scale: 1,
        duration: 0.62,
        ease: "expo.inOut",
        force3D: false,
      },
      detachAt
    );
  }

  // Pixel-exact handoff: inline "25%" turns on underneath while flyer dissolves cleanly
  if (target25El && flyer25El) {
    tl.set(target25El, { opacity: 1 }, landAt);
    tl.to(
      flyer25El,
      {
        opacity: 0,
        duration: 0.04,
        ease: "none",
      },
      landAt
    );
  }

  // Illuminate all surrounding description words smoothly into full ink
  if (descWords.length > 0) {
    tl.to(
      descWords,
      {
        opacity: 1,
        duration: 0.24,
        stagger: { each: 0.015 },
        ease: "power1.out",
      },
      detachAt + 0.24
    );
  }

  // Beat 4: Comfortable reading pause before releasing to #skills
  tl.to({}, { duration: 0.35 });

  // 3. Velocity-Driven Motion Blur for the spinning dial wheel & flying "25%"
  // Measures live scrubbed angular & 2D velocity each frame and strips filters at rest.
  let lastDialRot = dialWheel ? Number(gsap.getProperty(dialWheel, "rotation")) || 0 : 0;
  let lastFlyerX = flyer25El ? Number(gsap.getProperty(flyer25El, "x")) || 0 : 0;
  let lastFlyerY = flyer25El ? Number(gsap.getProperty(flyer25El, "y")) || 0 : 0;
  let currentDialBlur = 0;
  let currentFlyerBlurX = 0;
  let currentFlyerBlurY = 0;
  let dialFilterActive = false;
  let flyerFilterActive = false;

  const setDialFilterActive = (active: boolean) => {
    if (!dialWheel || dialFilterActive === active) return;
    dialFilterActive = active;
    dialWheel.style.filter = active ? "url(#about-motion-blur-dial)" : "";
  };

  const setFlyerFilterActive = (active: boolean) => {
    if (!flyer25El || flyerFilterActive === active) return;
    flyerFilterActive = active;
    flyer25El.style.filter = active ? "url(#about-motion-blur-flyer)" : "";
  };

  const updateMotionBlur = () => {
    // Dial angular velocity -> horizontal-dominant tangential streak
    if (dialWheel && dialBlurNode) {
      const nowRot = Number(gsap.getProperty(dialWheel, "rotation")) || 0;
      const dRot = Math.abs(nowRot - lastDialRot);
      lastDialRot = nowRot;

      const targetDialBlur = gsap.utils.clamp(0, 10, Math.max(0, dRot - 0.35) * 1.45);
      currentDialBlur += (targetDialBlur - currentDialBlur) * 0.28;

      if (currentDialBlur < 0.16 && targetDialBlur === 0) {
        currentDialBlur = 0;
        if (dialFilterActive) {
          dialBlurNode.setAttribute("stdDeviation", "0 0");
          setDialFilterActive(false);
        }
      } else {
        setDialFilterActive(true);
        dialBlurNode.setAttribute(
          "stdDeviation",
          `${currentDialBlur.toFixed(2)} ${(currentDialBlur * 0.14).toFixed(2)}`
        );
      }
    }

    // Flyer 2D velocity -> true directional vector blur along the drift path
    if (flyer25El && flyerBlurNode) {
      const nowX = Number(gsap.getProperty(flyer25El, "x")) || 0;
      const nowY = Number(gsap.getProperty(flyer25El, "y")) || 0;
      const flyerOp = Number(gsap.getProperty(flyer25El, "opacity")) || 0;

      const dx = flyerOp > 0.05 ? Math.abs(nowX - lastFlyerX) : 0;
      const dy = flyerOp > 0.05 ? Math.abs(nowY - lastFlyerY) : 0;
      lastFlyerX = nowX;
      lastFlyerY = nowY;

      const targetX = gsap.utils.clamp(0, 12, Math.max(0, dx - 0.8) * 0.55);
      const targetY = gsap.utils.clamp(0, 12, Math.max(0, dy - 0.8) * 0.55);

      currentFlyerBlurX += (targetX - currentFlyerBlurX) * 0.3;
      currentFlyerBlurY += (targetY - currentFlyerBlurY) * 0.3;

      if (
        currentFlyerBlurX < 0.16 &&
        currentFlyerBlurY < 0.16 &&
        targetX === 0 &&
        targetY === 0
      ) {
        currentFlyerBlurX = 0;
        currentFlyerBlurY = 0;
        if (flyerFilterActive) {
          flyerBlurNode.setAttribute("stdDeviation", "0 0");
          setFlyerFilterActive(false);
        }
      } else {
        setFlyerFilterActive(true);
        flyerBlurNode.setAttribute(
          "stdDeviation",
          `${currentFlyerBlurX.toFixed(2)} ${currentFlyerBlurY.toFixed(2)}`
        );
      }
    }
  };

  gsap.ticker.add(updateMotionBlur);

  return {
    timeline: tl,
    cleanup: () => {
      gsap.ticker.remove(updateMotionBlur);
      setDialFilterActive(false);
      setFlyerFilterActive(false);
      dialBlurNode?.setAttribute("stdDeviation", "0 0");
      flyerBlurNode?.setAttribute("stdDeviation", "0 0");
    },
  };
}

/**
 * Fallback for prefers-reduced-motion: keeps About Me title at top-left and full description visible.
 */
export function applyAboutReducedMotion(scopeEl: HTMLElement): void {
  const section = scopeEl.querySelector<HTMLElement>("[data-about-section]");
  if (section) gsap.set(section, { autoAlpha: 1 });
  const titleStage = scopeEl.querySelector<HTMLElement>(
    "[data-about-title-stage]"
  );
  const titleTarget = scopeEl.querySelector<HTMLElement>(
    "[data-about-title-target]"
  );
  const dialStage = scopeEl.querySelector<HTMLElement>(
    "[data-about-dial-stage]"
  );
  const flyer25El = scopeEl.querySelector<HTMLElement>(
    "[data-about-25-flyer]"
  );
  if (titleStage && titleTarget) {
    gsap.set(titleStage, { opacity: 0 });
    gsap.set(titleTarget.parentElement, { opacity: 1 });
  }
  if (dialStage) gsap.set(dialStage, { opacity: 0, display: "none" });
  if (flyer25El) gsap.set(flyer25El, { opacity: 0 });
  gsap.set(
    scopeEl.querySelectorAll(
      "[data-about-letter], [data-about-me-letter], [data-about-description], [data-about-desc-word], [data-about-25-target]"
    ),
    { opacity: 1, x: 0, y: 0, rotation: 0 }
  );
}
