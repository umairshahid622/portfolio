import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SectionTimelineResult } from "../components/SectionTimeline";

gsap.registerPlugin(ScrollTrigger);

/**
 * Standalone pinned scroll GSAP timeline for the 5-card Skills Deck transition.
 *
 * Architecture (zero transform conflicts):
 * - Inner [data-skills-deck-card] owns real-time elastic spring dealing & cushioned
 *   stack recoil as each card slaps onto the deck (never sluggish when scrolling slowly).
 * - Outer [data-skills-fan-wrap] owns the scrubbed Frame 5 fan-out into the curved
 *   horizontal rainbow arc across the page container.
 */
export function createSkillsDeckTimeline(
  scopeEl: HTMLElement
): SectionTimelineResult {
  const section = scopeEl.querySelector<HTMLElement>(
    "[data-skills-deck-section]"
  );
  const stage = scopeEl.querySelector<HTMLElement>("[data-skills-deck-stage]");
  const headingRail = scopeEl.querySelector<HTMLElement>(
    "[data-skills-heading-rail]"
  );
  const heading = scopeEl.querySelector<HTMLElement>("[data-skills-heading]");
  const fanWraps = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-skills-fan-wrap]")
  );
  const cards = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-skills-deck-card]")
  );
  const hoverCards = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-skills-hover-card]")
  );

  if (
    !section ||
    !stage ||
    cards.length === 0 ||
    fanWraps.length !== cards.length
  ) {
    return;
  }

  const blurNodes = cards.map((_, idx) =>
    scopeEl.querySelector<SVGFEGaussianBlurElement>(
      `[data-skills-deck-blur-node="${idx}"]`
    )
  );

  const count = cards.length;
  const mid = (count - 1) / 2;

  const getStackPose = (card: HTMLElement) => ({
    x: Number(card.dataset.stackX) || 0,
    y: Number(card.dataset.stackY) || 0,
    rotation: Number(card.dataset.stackRotate) || 0,
  });

  // Compute responsive fan-out poses that compensate for each card's subtle stack offset
  const getFanDeltaPose = (index: number) => {
    const k = index - mid; // -2, -1, 0, +1, +2
    const stageWidth = stage.clientWidth || window.innerWidth;
    const cardWidth = cards[0]?.offsetWidth || 258;

    const usableWidth = Math.max(320, stageWidth - 190);
    const maxStep = (usableWidth - cardWidth) / Math.max(1, count - 1);
    const stepX = Math.min(maxStep, cardWidth * 0.74);

    const stackPose = getStackPose(cards[index]);
    const targetX = k * stepX;
    const targetY = k * k * 11 - 10;
    const targetRotation = k * 7;

    return {
      x: targetX - stackPose.x,
      y: targetY - stackPose.y,
      rotation: targetRotation - stackPose.rotation,
    };
  };

  const getDealStartY = () => Math.round(window.innerHeight * 0.74);

  // Compute exact horizontal center offset for "My Skills" inside its max-w-7xl rail
  const getHeadingCenterX = () => {
    if (!headingRail || !heading) return 0;
    const styles = getComputedStyle(headingRail);
    const padL = parseFloat(styles.paddingLeft) || 0;
    const padR = parseFloat(styles.paddingRight) || 0;
    const innerWidth = headingRail.clientWidth - padL - padR;
    return Math.max(0, Math.round((innerWidth - heading.offsetWidth) / 2));
  };

  // Start "My Skills" centered horizontally in the middle of the screen (Card 1 is already centered below)
  let headingDockedLeft = false;
  if (heading) {
    gsap.set(heading, {
      x: getHeadingCenterX(),
      scaleX: 1,
      scaleY: 1,
      skewX: 0,
      transformOrigin: "left center",
    });
  }

  // Elastic squash-and-stretch glide toward the left rail right as Card 2 arrives
  const shiftHeadingLeft = () => {
    if (!heading || headingDockedLeft) return;
    headingDockedLeft = true;
    gsap.killTweensOf(heading);

    const hTl = gsap.timeline();

    // Glide left with springy elastic settle at x: 0
    hTl.to(
      heading,
      {
        x: 0,
        duration: 0.78,
        ease: "elastic.out(1, 0.52)",
      },
      0
    );

    // Phase 1: Stretch horizontally & lean into motion as it zips left
    hTl.to(
      heading,
      {
        scaleX: 1.34,
        scaleY: 0.86,
        skewX: 10,
        duration: 0.16,
        ease: "power2.out",
      },
      0
    );

    // Phase 2: Impact compression on arrival at the left edge
    hTl.to(
      heading,
      {
        scaleX: 0.88,
        scaleY: 1.09,
        skewX: -5,
        duration: 0.12,
        ease: "power2.inOut",
      },
      0.16
    );

    // Phase 3: Elastic spring bounce back to crisp 1:1 typography
    hTl.to(
      heading,
      {
        scaleX: 1,
        scaleY: 1,
        skewX: 0,
        duration: 0.62,
        ease: "elastic.out(1.2, 0.42)",
      },
      0.28
    );
  };

  // Reverse stretch back to horizontal center when scrolling back before Card 2
  const resetHeadingCenter = () => {
    if (!heading || !headingDockedLeft) return;
    headingDockedLeft = false;
    gsap.killTweensOf(heading);

    const centerX = getHeadingCenterX();
    const hTl = gsap.timeline();

    hTl.to(
      heading,
      {
        x: centerX,
        duration: 0.56,
        ease: "back.out(1.4)",
      },
      0
    );
    hTl.to(
      heading,
      {
        scaleX: 1.22,
        scaleY: 0.9,
        skewX: -7,
        duration: 0.14,
        ease: "power2.out",
      },
      0
    );
    hTl.to(
      heading,
      {
        scaleX: 1,
        scaleY: 1,
        skewX: 0,
        duration: 0.42,
        ease: "elastic.out(1.05, 0.5)",
      },
      0.14
    );
  };

  // Initial states
  fanWraps.forEach((wrap) => {
    gsap.set(wrap, { x: 0, y: 0, rotation: 0, scale: 1 });
  });

  cards.forEach((card, idx) => {
    const stackPose = getStackPose(card);
    if (idx === 0) {
      gsap.set(card, {
        x: stackPose.x,
        y: stackPose.y,
        rotation: stackPose.rotation,
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
        transformOrigin: "center center",
      });
    } else {
      gsap.set(card, {
        x: stackPose.x * 1.6,
        y: getDealStartY(),
        rotation: stackPose.rotation * 2.8,
        scaleX: 0.9,
        scaleY: 1.08,
        opacity: 0,
        transformOrigin: "center center",
      });
    }
  });

  const dealt = cards.map((_, idx) => idx === 0);

  // Real-time spring deal & cushioned recoil onto cards already in the stack
  const dealCardIn = (idx: number) => {
    const card = cards[idx];
    const stackPose = getStackPose(card);

    gsap.killTweensOf(card);

    const dealTl = gsap.timeline();

    // Crisp fast opacity so the card is immediately solid as it launches up
    dealTl.to(
      card,
      {
        opacity: 1,
        duration: 0.14,
        ease: "power2.out",
      },
      0
    );

    // Snappy spring flight up from below with natural overshoot past stackY and settle
    dealTl.to(
      card,
      {
        x: stackPose.x,
        y: stackPose.y,
        duration: 0.68,
        ease: "back.out(1.55)",
      },
      0
    );

    // Elastic squash-and-stretch + rotational spring jiggle on impact
    dealTl.to(
      card,
      {
        scaleX: 1,
        scaleY: 1,
        duration: 0.82,
        ease: "elastic.out(1.1, 0.48)",
      },
      0.06
    );

    dealTl.to(
      card,
      {
        rotation: stackPose.rotation,
        duration: 0.86,
        ease: "elastic.out(1.25, 0.42)",
      },
      0.04
    );

    // Tactile spring cushion recoil on the cards underneath when this card lands
    for (let j = 0; j < idx; j++) {
      const below = cards[j];
      const belowPose = getStackPose(below);
      const depthScale = 1 - (idx - j) * 0.014;

      gsap.fromTo(
        below,
        { y: belowPose.y + 7, scaleX: depthScale * 0.985, scaleY: depthScale * 0.985 },
        {
          y: belowPose.y,
          scaleX: depthScale,
          scaleY: depthScale,
          duration: 0.58,
          delay: 0.16,
          ease: "elastic.out(1.05, 0.5)",
          overwrite: "auto",
        }
      );
    }
  };

  const retractCardOut = (idx: number) => {
    const card = cards[idx];
    const stackPose = getStackPose(card);

    gsap.killTweensOf(card);
    gsap.to(card, {
      x: stackPose.x * 1.6,
      y: getDealStartY(),
      rotation: stackPose.rotation * 2.8,
      scaleX: 0.9,
      scaleY: 1.08,
      opacity: 0,
      duration: 0.34,
      ease: "power2.in",
    });

    // Gently re-expand cards underneath as top card peels off
    for (let j = 0; j < idx; j++) {
      const below = cards[j];
      const depthScale = 1 - (idx - 1 - j) * 0.014;
      gsap.to(below, {
        scaleX: depthScale,
        scaleY: depthScale,
        duration: 0.35,
        ease: "back.out(1.5)",
        overwrite: "auto",
      });
    }
  };

  // Scroll progress thresholds where Cards 2, 3, 4, 5 spring onto the stack
  // Leaves 0.00->0.11 for Card 1 solo, 0.11->0.56 for stacking, 0.64->0.90 for fan-out
  const dealThresholds = cards.map((_, idx) =>
    idx === 0 ? 0 : 0.11 + (idx - 1) * 0.13
  );
  let lastFanRestored = false;
  let isHoverReady = false;

  const liftCard = (hoverCard: HTMLElement) => {
    hoverCard.dataset.hovered = "true";
    gsap.to(hoverCard, {
      y: -38,
      scale: 1.035,
      duration: 0.42,
      ease: "back.out(1.9)",
      overwrite: "auto",
    });
  };

  const lowerCard = (hoverCard: HTMLElement) => {
    delete hoverCard.dataset.hovered;
    gsap.to(hoverCard, {
      y: 0,
      scale: 1,
      duration: 0.34,
      ease: "power3.out",
      overwrite: "auto",
    });
  };

  const resetAllHovers = () => {
    hoverCards.forEach((hc) => lowerCard(hc));
  };

  const hoverListeners: Array<{
    el: HTMLElement;
    onEnter: () => void;
    onLeave: () => void;
  }> = [];

  hoverCards.forEach((hc) => {
    const onEnter = () => {
      if (!isHoverReady) return;
      liftCard(hc);
    };
    const onLeave = () => {
      lowerCard(hc);
    };
    hc.addEventListener("pointerenter", onEnter);
    hc.addEventListener("pointerleave", onLeave);
    hc.addEventListener("focus", onEnter);
    hc.addEventListener("blur", onLeave);
    hoverListeners.push({ el: hc, onEnter, onLeave });
  });

  const tl = gsap.timeline({
    scrollTrigger: {
      id: "skills-deck-timeline",
      trigger: section,
      pin: section,
      start: "top top",
      end: () => `+=${Math.round(window.innerHeight * 2.65)}`,
      scrub: 0.65,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onRefresh: () => {
        if (heading && !headingDockedLeft) {
          gsap.set(heading, { x: getHeadingCenterX(), scaleX: 1, scaleY: 1, skewX: 0 });
        }
      },
      onUpdate: (self) => {
        const p = self.progress;

        // Enable pull-out hover once the 5 cards are fanning out
        const nextHoverReady = p >= 0.78;
        if (!nextHoverReady && isHoverReady) {
          resetAllHovers();
        }
        isHoverReady = nextHoverReady;

        for (let i = 1; i < count; i++) {
          const threshold = dealThresholds[i];
          if (p >= threshold && !dealt[i]) {
            dealt[i] = true;
            dealCardIn(i);
            if (i === 1) {
              shiftHeadingLeft();
            }
          } else if (p < threshold - 0.025 && dealt[i]) {
            dealt[i] = false;
            retractCardOut(i);
            if (i === 1) {
              resetHeadingCenter();
            }
          }
        }

        // Restore full 1.0 scale on all stacked cards as fan-out begins
        const isFanning = p >= 0.62;
        if (isFanning && !lastFanRestored) {
          lastFanRestored = true;
          cards.forEach((card) => {
            gsap.to(card, {
              scaleX: 1,
              scaleY: 1,
              duration: 0.35,
              ease: "back.out(1.4)",
              overwrite: "auto",
            });
          });
        } else if (!isFanning && lastFanRestored) {
          lastFanRestored = false;
          cards.forEach((card, idx) => {
            if (!dealt[idx]) return;
            const depthScale = 1 - (count - 1 - idx) * 0.014;
            gsap.to(card, {
              scaleX: depthScale,
              scaleY: depthScale,
              duration: 0.25,
              ease: "power2.out",
              overwrite: "auto",
            });
          });
        }
      },
    },
  });

  // 0.00 -> 0.64: Stacking phase (real-time springs driven cleanly by onUpdate thresholds)
  tl.to({}, { duration: 0.64 }, 0);

  // 0.64 -> 0.90: Frame 5 smooth fan-out into the sweeping rainbow arc
  fanWraps.forEach((wrap, idx) => {
    tl.to(
      wrap,
      {
        x: () => getFanDeltaPose(idx).x,
        y: () => getFanDeltaPose(idx).y,
        rotation: () => getFanDeltaPose(idx).rotation,
        duration: 0.26,
        ease: "expo.inOut",
      },
      0.64
    );
  });

  // 0.90 -> 1.00: Brief hold on the full fanned 5-card arc before releasing to #experience
  tl.to({}, { duration: 0.1 }, 0.9);

  // Live velocity-driven motion blur (vertical shutter streak while springing onto stack)
  const lastX = cards.map((c) => Number(gsap.getProperty(c, "x")) || 0);
  const lastY = cards.map((c) => Number(gsap.getProperty(c, "y")) || 0);
  const curBlurX = cards.map(() => 0);
  const curBlurY = cards.map(() => 0);
  const filterOn = cards.map(() => false);

  const updateDeckBlur = () => {
    cards.forEach((card, idx) => {
      const node = blurNodes[idx];
      if (!node) return;

      const wrap = fanWraps[idx];
      const nowX =
        (Number(gsap.getProperty(card, "x")) || 0) +
        (Number(gsap.getProperty(wrap, "x")) || 0);
      const nowY =
        (Number(gsap.getProperty(card, "y")) || 0) +
        (Number(gsap.getProperty(wrap, "y")) || 0);
      const op = Number(gsap.getProperty(card, "opacity")) || 0;

      const dx = op > 0.05 ? Math.abs(nowX - lastX[idx]) : 0;
      const dy = op > 0.05 ? Math.abs(nowY - lastY[idx]) : 0;
      lastX[idx] = nowX;
      lastY[idx] = nowY;

      const targetX = gsap.utils.clamp(0, 7, Math.max(0, dx - 3) * 0.2);
      const targetY = gsap.utils.clamp(0, 14, Math.max(0, dy - 3.5) * 0.34);

      curBlurX[idx] += (targetX - curBlurX[idx]) * 0.32;
      curBlurY[idx] += (targetY - curBlurY[idx]) * 0.32;

      if (
        curBlurX[idx] < 0.16 &&
        curBlurY[idx] < 0.16 &&
        targetX === 0 &&
        targetY === 0
      ) {
        curBlurX[idx] = 0;
        curBlurY[idx] = 0;
        if (filterOn[idx]) {
          filterOn[idx] = false;
          node.setAttribute("stdDeviation", "0 0");
          card.style.filter = "";
        }
      } else {
        if (!filterOn[idx]) {
          filterOn[idx] = true;
          card.style.filter = `url(#skills-deck-blur-${idx})`;
        }
        node.setAttribute(
          "stdDeviation",
          `${curBlurX[idx].toFixed(2)} ${curBlurY[idx].toFixed(2)}`
        );
      }
    });
  };

  gsap.ticker.add(updateDeckBlur);

  return {
    timeline: tl,
    cleanup: () => {
      gsap.ticker.remove(updateDeckBlur);
      if (heading) {
        gsap.killTweensOf(heading);
      }
      hoverListeners.forEach(({ el, onEnter, onLeave }) => {
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("pointerleave", onLeave);
        el.removeEventListener("focus", onEnter);
        el.removeEventListener("blur", onLeave);
        delete el.dataset.hovered;
        gsap.killTweensOf(el);
        gsap.set(el, { y: 0, scale: 1 });
      });
      cards.forEach((card, idx) => {
        gsap.killTweensOf(card);
        card.style.filter = "";
        blurNodes[idx]?.setAttribute("stdDeviation", "0 0");
      });
    },
  };
}

/**
 * Fallback for prefers-reduced-motion: displays all 5 cards fanned cleanly in their final arc.
 */
export function applySkillsDeckReducedMotion(scopeEl: HTMLElement): void {
  const stage = scopeEl.querySelector<HTMLElement>("[data-skills-deck-stage]");
  const heading = scopeEl.querySelector<HTMLElement>("[data-skills-heading]");
  const fanWraps = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-skills-fan-wrap]")
  );
  const cards = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-skills-deck-card]")
  );
  if (!stage || cards.length === 0) return;

  if (heading) {
    gsap.set(heading, { x: 0, scaleX: 1, scaleY: 1, skewX: 0 });
  }

  const count = cards.length;
  const mid = (count - 1) / 2;
  const stageWidth = stage.clientWidth || window.innerWidth;
  const cardWidth = cards[0]?.offsetWidth || 258;
  const usableWidth = Math.max(320, stageWidth - 190);
  const stepX = Math.min(
    (usableWidth - cardWidth) / Math.max(1, count - 1),
    cardWidth * 0.74
  );

  cards.forEach((card, idx) => {
    const k = idx - mid;
    card.style.filter = "";
    gsap.set(card, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, opacity: 1 });
    if (fanWraps[idx]) {
      gsap.set(fanWraps[idx], {
        x: k * stepX,
        y: k * k * 11 - 10,
        rotation: k * 7,
        scale: 1,
      });
    }
  });
}
