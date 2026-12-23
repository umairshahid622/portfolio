import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SectionTimelineResult } from "../components/SectionTimeline";

gsap.registerPlugin(ScrollTrigger);

/**
 * Standalone pinned scroll GSAP timeline for the 5-card Skills Deck transition.
 *
 * Choreography (matching the 5 storyboard frames):
 * - Frame 1: Card 1 lands centered at a gentle organic tilt.
 * - Frames 2–4: Cards 2, 3, 4, and 5 deal rapidly upward onto the deck from below
 *   with live vertical (Y-axis) motion blur while in flight, forming a tight 5-card stack.
 * - Frame 5: After a crisp beat on the full stack, all 5 cards fan out smoothly into
 *   a sweeping horizontal rainbow arc across the page container.
 */
export function createSkillsDeckTimeline(
  scopeEl: HTMLElement
): SectionTimelineResult {
  const section = scopeEl.querySelector<HTMLElement>(
    "[data-skills-deck-section]"
  );
  const stage = scopeEl.querySelector<HTMLElement>("[data-skills-deck-stage]");
  const cards = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-skills-deck-card]")
  );

  if (!section || !stage || cards.length === 0) return;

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

  // Compute responsive fan-out poses that fit comfortably within the max-w-7xl container
  const getFanPose = (index: number) => {
    const k = index - mid; // -2, -1, 0, +1, +2
    const stageWidth = stage.clientWidth || window.innerWidth;
    const cardWidth = cards[0]?.offsetWidth || 260;

    // Fit all 5 rotated fanned cards cleanly inside the page container margins
    const usableWidth = Math.max(320, stageWidth - 190);
    const maxStep = (usableWidth - cardWidth) / Math.max(1, count - 1);
    const stepX = Math.min(maxStep, cardWidth * 0.74);

    const x = k * stepX;
    // Gentle parabolic arch: center card sits slightly higher, outer cards curve softly downward
    const y = k * k * 11 - 10;
    const rotation = k * 7;

    return { x, y, rotation };
  };

  const getDealStartY = () => Math.round(window.innerHeight * 0.78);

  // Initial state: Card 0 sits tilted in center (Frame 1); Cards 1..4 wait below the viewport
  cards.forEach((card, idx) => {
    const stackPose = getStackPose(card);
    if (idx === 0) {
      gsap.set(card, {
        x: stackPose.x,
        y: stackPose.y,
        rotation: stackPose.rotation,
        scale: 1,
        opacity: 1,
      });
    } else {
      gsap.set(card, {
        x: stackPose.x * 1.4,
        y: getDealStartY(),
        rotation: stackPose.rotation * 2.2,
        scale: 0.94,
        opacity: 0,
      });
    }
  });

  const tl = gsap.timeline({
    scrollTrigger: {
      id: "skills-deck-timeline",
      trigger: section,
      pin: section,
      start: "top top",
      end: () => `+=${Math.round(window.innerHeight * 2.6)}`,
      scrub: 0.65,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  // Frame 1 hold: show Card 1 solo before dealing begins
  let cursor = 0.22;
  tl.to({}, { duration: cursor }, 0);

  // Frames 2 -> 4: Deal cards 2..5 rapidly onto the stack from below
  const dealDur = 0.44;
  const dealStep = 0.34;

  for (let i = 1; i < count; i++) {
    const card = cards[i];
    const stackPose = getStackPose(card);

    tl.fromTo(
      card,
      {
        x: stackPose.x * 1.4,
        y: () => getDealStartY(),
        rotation: stackPose.rotation * 2.2,
        scale: 0.94,
        opacity: 0,
      },
      {
        x: stackPose.x,
        y: stackPose.y,
        rotation: stackPose.rotation,
        scale: 1,
        opacity: 1,
        duration: dealDur,
        ease: "power3.out",
      },
      cursor
    );

    // Subtle settle compression on cards already beneath the newly slapped card
    if (i > 0) {
      const beneath = cards.slice(0, i);
      tl.to(
        beneath,
        {
          scale: (idx) => 1 - (i - idx) * 0.014,
          duration: 0.2,
          ease: "power2.out",
        },
        cursor + dealDur * 0.55
      );
    }

    cursor += dealStep;
  }

  // Frame 4 hold: crisp pause showing the completed tight 5-card stack
  const stackCompleteAt = cursor + (dealDur - dealStep);
  const fanStartAt = stackCompleteAt + 0.3;
  tl.to({}, { duration: 0.3 }, stackCompleteAt);

  // Frame 5: Fan all 5 cards smoothly out into the sweeping horizontal arc
  const fanDur = 0.82;
  cards.forEach((card, idx) => {
    tl.to(
      card,
      {
        x: () => getFanPose(idx).x,
        y: () => getFanPose(idx).y,
        rotation: () => getFanPose(idx).rotation,
        scale: 1,
        duration: fanDur,
        ease: "expo.inOut",
      },
      fanStartAt
    );
  });

  // Final hold on the fanned 5-card arc before releasing to #experience
  tl.to({}, { duration: 0.45 }, fanStartAt + fanDur);

  // Live velocity-driven motion blur (vertical while dealing up, horizontal while fanning)
  const lastX = cards.map((c) => Number(gsap.getProperty(c, "x")) || 0);
  const lastY = cards.map((c) => Number(gsap.getProperty(c, "y")) || 0);
  const curBlurX = cards.map(() => 0);
  const curBlurY = cards.map(() => 0);
  const filterOn = cards.map(() => false);

  const updateDeckBlur = () => {
    cards.forEach((card, idx) => {
      const node = blurNodes[idx];
      if (!node) return;

      const nowX = Number(gsap.getProperty(card, "x")) || 0;
      const nowY = Number(gsap.getProperty(card, "y")) || 0;
      const op = Number(gsap.getProperty(card, "opacity")) || 0;

      const dx = op > 0.05 ? Math.abs(nowX - lastX[idx]) : 0;
      const dy = op > 0.05 ? Math.abs(nowY - lastY[idx]) : 0;
      lastX[idx] = nowX;
      lastY[idx] = nowY;

      const targetX = gsap.utils.clamp(0, 7, Math.max(0, dx - 3) * 0.2);
      const targetY = gsap.utils.clamp(0, 14, Math.max(0, dy - 3.5) * 0.34);

      curBlurX[idx] += (targetX - curBlurX[idx]) * 0.3;
      curBlurY[idx] += (targetY - curBlurY[idx]) * 0.3;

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
      cards.forEach((card, idx) => {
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
  const cards = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-skills-deck-card]")
  );
  if (!stage || cards.length === 0) return;

  const count = cards.length;
  const mid = (count - 1) / 2;
  const stageWidth = stage.clientWidth || window.innerWidth;
  const cardWidth = cards[0]?.offsetWidth || 260;
  const usableWidth = Math.max(320, stageWidth - 190);
  const stepX = Math.min(
    (usableWidth - cardWidth) / Math.max(1, count - 1),
    cardWidth * 0.74
  );

  cards.forEach((card, idx) => {
    const k = idx - mid;
    card.style.filter = "";
    gsap.set(card, {
      x: k * stepX,
      y: k * k * 11 - 10,
      rotation: k * 7,
      scale: 1,
      opacity: 1,
    });
  });
}
