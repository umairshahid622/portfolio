import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SectionTimelineResult } from "../components/SectionTimeline";

gsap.registerPlugin(ScrollTrigger);

/**
 * Builds the standalone pinned horizontal-scroll GSAP timeline
 * for the Work Experience section (left -> right progression).
 *
 * Choreography:
 * - On entering the section, the leading axis line sweeps from the left edge
 *   into Dot 0 and triggers Card 0's spring-jiggle reveal right above the stem.
 * - While pinned, scrolling moves the track and axis progress line in 1:1 sync;
 *   the exact instant the line touches Dot i at viewport center, Dot i pops,
 *   the vertical stem zips up, and Card i springs & jiggles open right above the line.
 * - Dual-layer depth parallax separates the far background year watermark
 *   from the foreground card both while scrolling horizontally and on pointer movement.
 */
export function createExperienceTimeline(
  scopeEl: HTMLElement
): SectionTimelineResult {
  const section = scopeEl.querySelector<HTMLElement>(
    "[data-experience-section]"
  );
  const viewport = scopeEl.querySelector<HTMLElement>(
    "[data-experience-viewport]"
  );
  const track = scopeEl.querySelector<HTMLElement>("[data-experience-track]");
  const nodes = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-timeline-node]")
  );
  const headingLetters = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-experience-heading-letter]")
  );

  if (!section || !viewport || !track || nodes.length === 0) return;

  const leadBar = scopeEl.querySelector<HTMLElement>("[data-timeline-lead]");
  const progressBar = scopeEl.querySelector<HTMLElement>(
    "[data-timeline-progress]"
  );
  const cards = nodes.map((n) =>
    n.querySelector<HTMLElement>("[data-timeline-card]")
  );
  const stems = nodes.map((n) =>
    n.querySelector<HTMLElement>("[data-timeline-stem]")
  );
  const dots = nodes.map((n) =>
    n.querySelector<HTMLElement>("[data-timeline-dot]")
  );
  const watermarks = nodes.map((n) =>
    n.querySelector<HTMLElement>("[data-timeline-watermark]")
  );
  const labels = nodes.map((n) =>
    n.querySelector<HTMLElement>("[data-timeline-label]")
  );
  const pointerBgLayers = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-pointer-parallax-bg]")
  );
  const pointerCardLayers = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-pointer-parallax-card]")
  );
  const cardBlurNode = scopeEl.querySelector<SVGFEGaussianBlurElement>(
    "[data-motion-blur-card-node]"
  );
  const bgBlurNode = scopeEl.querySelector<SVGFEGaussianBlurElement>(
    "[data-motion-blur-bg-node]"
  );

  const measure = () => {
    const viewportWidth = viewport.clientWidth;
    const viewportCenter = viewportWidth / 2;
    const centers = nodes.map((n) => n.offsetLeft + n.offsetWidth / 2);
    const firstCenter = centers[0];
    const lastCenter = centers[centers.length - 1];
    const totalSpan = Math.max(1, lastCenter - firstCenter);

    // Start the timeline earlier: Dot 0 waits off to the right while the leading orange
    // line already extends from the left edge up to viewport center (midway before Card 1).
    const leadSpan = Math.min(
      Math.round(viewportWidth * 0.34),
      Math.max(160, Math.round(firstCenter * 0.6))
    );
    const leadStartScaleX =
      firstCenter > 0 ? Math.max(0, (firstCenter - leadSpan) / firstCenter) : 0;

    if (leadBar) {
      gsap.set(leadBar, {
        left: 0,
        width: firstCenter,
      });
    }

    if (progressBar) {
      gsap.set(progressBar, {
        left: firstCenter,
        width: Math.max(0, lastCenter - firstCenter),
      });
    }

    return {
      centers,
      totalSpan,
      leadSpan,
      leadStartScaleX,
      introStartX: viewportCenter - firstCenter + leadSpan,
      xFor: (index: number) => viewportCenter - centers[index],
      progressFor: (index: number) =>
        nodes.length > 1 ? (centers[index] - firstCenter) / totalSpan : 1,
    };
  };

  // Resolve each milestone's CSS variable accent color for smooth GSAP axis color morphing
  const rootStyles = getComputedStyle(document.documentElement);
  const resolveNodeAccent = (node: HTMLElement): string => {
    const accentName = node.dataset.accent;
    if (accentName) {
      const val = rootStyles.getPropertyValue(`--color-${accentName}`).trim();
      if (val) return val;
    }
    return rootStyles.getPropertyValue("--color-foreground").trim() || "#17140e";
  };
  const nodeAccents = nodes.map(resolveNodeAccent);

  const initial = measure();

  // Start track shifted right so the orange line sits earlier (before Dot 0) and Card 0 reveals late
  gsap.set(track, { x: initial.introStartX });
  if (leadBar) {
    gsap.set(leadBar, {
      scaleX: initial.leadStartScaleX,
      transformOrigin: "left center",
      backgroundColor: nodeAccents[0],
    });
  }
  if (progressBar) {
    gsap.set(progressBar, {
      scaleX: 0,
      transformOrigin: "left center",
      backgroundColor: nodeAccents[0],
    });
  }

  cards.forEach((card) => {
    if (!card) return;
    gsap.set(card, {
      opacity: 0,
      x: 48,
      y: 0,
      scaleX: 0.86,
      scaleY: 0.12,
      rotation: -1.8,
      transformOrigin: "bottom center",
    });
  });

  stems.forEach((stem) => {
    if (!stem) return;
    gsap.set(stem, { scaleY: 0, transformOrigin: "bottom center" });
  });

  dots.forEach((dot) => {
    if (!dot) return;
    gsap.set(dot, { scale: 0.55, opacity: 0.32 });
  });

  watermarks.forEach((wm) => {
    if (!wm) return;
    gsap.set(wm, {
      opacity: 0,
      x: -140,
      y: 22,
    });
  });

  pointerBgLayers.forEach((bg) => {
    gsap.set(bg, { opacity: 1 });
  });

  labels.forEach((label) => {
    if (!label) return;
    gsap.set(label, { opacity: 0.35, y: 8 });
  });

  /**
   * Real-time spring + jiggle reveal for a single milestone node.
   * Fires cleanly the exact moment the axis line touches its dot — never scrubbed half-open.
   */
  const buildCardSpringReveal = (index: number) => {
    const revealTl = gsap.timeline({ paused: true });
    const dot = dots[index];
    const stem = stems[index];
    const card = cards[index];
    const wm = watermarks[index];
    const label = labels[index];

    // 1. Dot pops on line contact
    if (dot) {
      revealTl.to(
        dot,
        {
          opacity: 1,
          duration: 0.1,
          ease: "power2.out",
        },
        0
      );
      revealTl.to(
        dot,
        {
          scale: 1,
          duration: 0.42,
          ease: "elastic.out(1.25, 0.45)",
        },
        0
      );
    }

    // 2. Vertical stem zips straight up from the dot
    if (stem) {
      revealTl.to(
        stem,
        {
          scaleY: 1,
          duration: 0.13,
          ease: "power3.out",
        },
        0.02
      );
    }

    // 3. Card springs & jiggles upward strictly above the stem (bottom edge anchored at y: 0)
    if (card) {
      revealTl.to(
        card,
        {
          opacity: 1,
          duration: 0.11,
          ease: "power2.out",
        },
        0.13
      );
      revealTl.to(
        card,
        {
          scaleX: 1,
          scaleY: 1,
          duration: 0.78,
          ease: "elastic.out(1.05, 0.48)",
        },
        0.13
      );
      revealTl.to(
        card,
        {
          rotation: 0,
          duration: 0.74,
          ease: "elastic.out(1.35, 0.38)",
        },
        0.13
      );
    }

    // 4. Giant light year rises smoothly behind the card
    if (wm) {
      revealTl.to(
        wm,
        {
          opacity: 1,
          y: 0,
          duration: 0.52,
          ease: "back.out(1.6)",
        },
        0.18
      );
    }

    // 5. Company & date label under the dot lifts into full ink
    if (label) {
      revealTl.to(
        label,
        {
          opacity: 1,
          y: 0,
          duration: 0.32,
          ease: "back.out(1.5)",
        },
        0.08
      );
    }

    return revealTl;
  };

  // Hide "Work Experience" heading letters initially — they stagger in right as the section timeline starts
  let headingRevealed = false;
  const headingRevealTl = gsap.timeline({ paused: true });
  if (headingLetters.length > 0) {
    gsap.set(headingLetters, {
      opacity: 0,
      y: 34,
      rotation: 3,
    });
    headingRevealTl.to(headingLetters, {
      opacity: 1,
      y: 0,
      rotation: 0,
      duration: 0.56,
      stagger: 0.026,
      ease: "expo.out",
    });
  }

  const revealHeading = () => {
    if (headingRevealed || headingLetters.length === 0) return;
    headingRevealed = true;
    headingRevealTl.timeScale(1).play();
  };

  const hideHeading = () => {
    if (!headingRevealed || headingLetters.length === 0) return;
    headingRevealed = false;
    headingRevealTl.timeScale(1.8).reverse();
  };

  const cardReveals = nodes.map((_, i) => buildCardSpringReveal(i));
  const revealed = nodes.map(() => false);

  // Extended Pinned Horizontal-Scroll Timeline:
  // 0 -> introGlideDur: leading orange line approaches & touches Dot 0 (late reveal for Card 0!)
  // then hold -> glide to Dot 1 -> hold -> glide to Dot 2 -> hold
  const introGlideDur = 0.72;
  const holdDur = 0.3;
  const glideDur = 0.9;
  const touchTimes: number[] = [introGlideDur];

  let cursor = introGlideDur + holdDur;
  for (let i = 1; i < nodes.length; i++) {
    const touchAt = cursor + glideDur;
    touchTimes.push(touchAt);
    cursor = touchAt + holdDur;
  }
  const totalDuration = cursor;

  const tl = gsap.timeline({
    scrollTrigger: {
      id: "experience-horizontal-timeline",
      trigger: section,
      pin: section,
      start: "top top",
      end: () => {
        const m = measure();
        return `+=${Math.max((m.totalSpan + m.leadSpan) * 1.0, window.innerHeight * 2.15)}`;
      },
      scrub: 0.7,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onRefreshInit: () => {
        gsap.set(track, { clearProps: "x" });
      },
      onRefresh: () => {
        measure();
      },
      onEnter: () => {
        revealHeading();
      },
      onEnterBack: () => {
        revealHeading();
      },
      onLeaveBack: () => {
        hideHeading();
      },
      onUpdate: (self) => {
        if (self.progress > 0.001) {
          revealHeading();
        }
        const currentTime = self.progress * totalDuration;
        for (let i = 0; i < nodes.length; i++) {
          const touchAt = touchTimes[i];
          if (currentTime >= touchAt - 0.015 && !revealed[i]) {
            revealed[i] = true;
            cardReveals[i].timeScale(1).play();
          } else if (currentTime < touchAt - 0.05 && revealed[i]) {
            revealed[i] = false;
            cardReveals[i].timeScale(1.7).reverse();
          }
        }
      },
    },
  });

  // Initial extended approach: line starts midway before Card 1 -> glides smoothly to touch Dot 0
  tl.fromTo(
    track,
    { x: () => measure().introStartX },
    { x: () => measure().xFor(0), duration: introGlideDur, ease: "none" },
    0
  );

  if (leadBar) {
    tl.fromTo(
      leadBar,
      { scaleX: () => measure().leadStartScaleX },
      { scaleX: 1, duration: introGlideDur, ease: "none" },
      0
    );
  }

  // Incoming parallax for Card 0 so it settles dead-center right as the line touches Dot 0
  if (watermarks[0]) {
    tl.fromTo(
      watermarks[0],
      { x: -140 },
      { x: 0, duration: introGlideDur, ease: "none" },
      0
    );
  }
  if (cards[0]) {
    tl.fromTo(
      cards[0],
      { x: 48 },
      { x: 0, duration: introGlideDur, ease: "none" },
      0
    );
  }

  // Reading hold on Card 0 after late reveal
  tl.to({}, { duration: holdDur }, introGlideDur);

  // Build horizontal glides, axis line extensions, and opposing scroll depth parallax
  let segCursor = introGlideDur + holdDur;
  for (let i = 1; i < nodes.length; i++) {
    const prevIdx = i - 1;

    tl.to(
      track,
      {
        x: () => measure().xFor(i),
        duration: glideDur,
        ease: "none",
      },
      segCursor
    );

    if (progressBar) {
      tl.to(
        progressBar,
        {
          scaleX: () => measure().progressFor(i),
          backgroundColor: nodeAccents[i],
          duration: glideDur,
          ease: "none",
        },
        segCursor
      );
    }

    if (leadBar) {
      tl.to(
        leadBar,
        {
          backgroundColor: nodeAccents[i],
          duration: glideDur,
          ease: "none",
        },
        segCursor
      );
    }

    // Outgoing milestone parallax (applies to every card except the last one):
    // Background year drifts rightward to the exact midpoint between current & next card
    // (stepDistance * 0.5) and fades away cleanly there.
    const prevWm = watermarks[prevIdx];
    const prevBgFade = pointerBgLayers[prevIdx];
    const prevCard = cards[prevIdx];
    if (prevWm) {
      tl.to(
        prevWm,
        {
          x: () => {
            const m = measure();
            return Math.abs(m.xFor(i) - m.xFor(prevIdx)) * 0.5;
          },
          duration: glideDur,
          ease: "none",
        },
        segCursor
      );
    }
    if (prevBgFade) {
      tl.fromTo(
        prevBgFade,
        { opacity: 1 },
        {
          opacity: 0,
          duration: glideDur * 0.45,
          ease: "power2.in",
        },
        segCursor + glideDur * 0.35
      );
    }
    if (prevCard) {
      tl.to(
        prevCard,
        { x: -56, duration: glideDur, ease: "none" },
        segCursor
      );
    }

    // Incoming milestone parallax: settles cleanly to x: 0 right as line touches Dot i
    const nextWm = watermarks[i];
    const nextCard = cards[i];
    if (nextWm) {
      tl.fromTo(
        nextWm,
        { x: -140 },
        { x: 0, duration: glideDur, ease: "none" },
        segCursor
      );
    }
    if (nextCard) {
      tl.fromTo(
        nextCard,
        { x: 48 },
        { x: 0, duration: glideDur, ease: "none" },
        segCursor
      );
    }

    // Hold at Dot i after touch so user enjoys the spring-jiggle reveal & reads the card
    const touchAt = segCursor + glideDur;
    tl.to({}, { duration: holdDur }, touchAt);
    segCursor = touchAt + holdDur;
  }

  // 3. Interactive Pointer Depth Parallax (fine pointers only)
  // Background year shifts deeper/opposite; foreground card floats subtly forward
  let cleanupPointer: (() => void) | undefined;

  if (
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: fine)").matches &&
    (pointerBgLayers.length > 0 || pointerCardLayers.length > 0)
  ) {
    const bgXSetters = pointerBgLayers.map((el) =>
      gsap.quickTo(el, "x", { duration: 0.75, ease: "power3.out" })
    );
    const bgYSetters = pointerBgLayers.map((el) =>
      gsap.quickTo(el, "y", { duration: 0.75, ease: "power3.out" })
    );
    const cardXSetters = pointerCardLayers.map((el) =>
      gsap.quickTo(el, "x", { duration: 0.65, ease: "power3.out" })
    );
    const cardYSetters = pointerCardLayers.map((el) =>
      gsap.quickTo(el, "y", { duration: 0.65, ease: "power3.out" })
    );

    const handlePointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      const bgX = -nx * 30;
      const bgY = -ny * 14;
      const cardX = nx * 10;
      const cardY = Math.min(0, ny * 6) + Math.max(0, ny * 2);

      bgXSetters.forEach((set) => set(bgX));
      bgYSetters.forEach((set) => set(bgY));
      cardXSetters.forEach((set) => set(cardX));
      cardYSetters.forEach((set) => set(cardY));
    };

    const handlePointerLeave = () => {
      bgXSetters.forEach((set) => set(0));
      bgYSetters.forEach((set) => set(0));
      cardXSetters.forEach((set) => set(0));
      cardYSetters.forEach((set) => set(0));
    };

    section.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    section.addEventListener("pointerleave", handlePointerLeave, {
      passive: true,
    });

    cleanupPointer = () => {
      section.removeEventListener("pointermove", handlePointerMove);
      section.removeEventListener("pointerleave", handlePointerLeave);
    };
  }

  // 4. Velocity-Driven Directional Horizontal Motion Blur (X-axis only)
  // Samples actual scrubbed track horizontal speed each frame so blur matches scrub inertia
  // and completely removes the filter at rest for 100% crisp sub-pixel text.
  let lastTrackX = Number(gsap.getProperty(track, "x")) || 0;
  let currentCardBlur = 0;
  let currentBgBlur = 0;
  let cardFilterActive = false;
  let bgFilterActive = false;

  const setCardFilterActive = (active: boolean) => {
    if (cardFilterActive === active) return;
    cardFilterActive = active;
    const value = active ? "url(#exp-motion-blur-card)" : "";
    pointerCardLayers.forEach((el) => {
      el.style.filter = value;
    });
  };

  const setBgFilterActive = (active: boolean) => {
    if (bgFilterActive === active) return;
    bgFilterActive = active;
    const value = active ? "url(#exp-motion-blur-bg)" : "";
    pointerBgLayers.forEach((el) => {
      el.style.filter = value;
    });
  };

  const updateMotionBlur = () => {
    const nowX = Number(gsap.getProperty(track, "x")) || 0;
    const dx = Math.abs(nowX - lastTrackX);
    lastTrackX = nowX;

    // Ignore micro-jitter (< 3px/frame) and cap directional streak cleanly
    const targetCardBlur = gsap.utils.clamp(0, 11, Math.max(0, dx - 3) * 0.24);
    const targetBgBlur = gsap.utils.clamp(0, 16, Math.max(0, dx - 2.2) * 0.34);

    currentCardBlur += (targetCardBlur - currentCardBlur) * 0.28;
    currentBgBlur += (targetBgBlur - currentBgBlur) * 0.24;

    if (cardBlurNode) {
      if (currentCardBlur < 0.18 && targetCardBlur === 0) {
        currentCardBlur = 0;
        if (cardFilterActive) {
          cardBlurNode.setAttribute("stdDeviation", "0 0");
          setCardFilterActive(false);
        }
      } else {
        setCardFilterActive(true);
        cardBlurNode.setAttribute(
          "stdDeviation",
          `${currentCardBlur.toFixed(2)} 0`
        );
      }
    }

    if (bgBlurNode) {
      if (currentBgBlur < 0.18 && targetBgBlur === 0) {
        currentBgBlur = 0;
        if (bgFilterActive) {
          bgBlurNode.setAttribute("stdDeviation", "0 0");
          setBgFilterActive(false);
        }
      } else {
        setBgFilterActive(true);
        bgBlurNode.setAttribute("stdDeviation", `${currentBgBlur.toFixed(2)} 0`);
      }
    }
  };

  gsap.ticker.add(updateMotionBlur);

  return {
    timeline: tl,
    cleanup: () => {
      cleanupPointer?.();
      gsap.ticker.remove(updateMotionBlur);
      headingRevealTl.kill();
      setCardFilterActive(false);
      setBgFilterActive(false);
      cardBlurNode?.setAttribute("stdDeviation", "0 0");
      bgBlurNode?.setAttribute("stdDeviation", "0 0");
    },
  };
}

/**
 * Fallback layout for users who prefer reduced motion:
 * keeps all cards, stems, dots, and axis progress fully visible with native horizontal scroll.
 */
export function applyExperienceReducedMotion(scopeEl: HTMLElement): void {
  const viewport = scopeEl.querySelector<HTMLElement>(
    "[data-experience-viewport]"
  );
  if (viewport) {
    viewport.style.overflowX = "auto";
  }
  gsap.set(
    scopeEl.querySelectorAll(
      "[data-experience-heading-letter], [data-timeline-card], [data-timeline-label], [data-timeline-watermark], [data-timeline-dot], [data-pointer-parallax-bg], [data-pointer-parallax-card]"
    ),
    { opacity: 1, y: 0, x: 0, scale: 1, scaleX: 1, scaleY: 1, rotation: 0 }
  );
  gsap.set(scopeEl.querySelectorAll("[data-timeline-stem]"), { scaleY: 1 });
  gsap.set(
    scopeEl.querySelectorAll("[data-timeline-lead], [data-timeline-progress]"),
    { scaleX: 1 }
  );
}
