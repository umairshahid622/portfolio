import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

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
 */
export function createExperienceTimeline(
  scopeEl: HTMLElement
): gsap.core.Timeline | void {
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

  const measure = () => {
    const viewportCenter = viewport.clientWidth / 2;
    const centers = nodes.map((n) => n.offsetLeft + n.offsetWidth / 2);
    const firstCenter = centers[0];
    const lastCenter = centers[centers.length - 1];
    const totalSpan = Math.max(1, lastCenter - firstCenter);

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
      xFor: (index: number) => viewportCenter - centers[index],
      progressFor: (index: number) =>
        nodes.length > 1 ? (centers[index] - firstCenter) / totalSpan : 1,
    };
  };

  const initial = measure();

  // Anchor track at milestone 0; keep all cards hidden strictly above their stem (y: 0)
  gsap.set(track, { x: initial.xFor(0) });
  if (leadBar) {
    gsap.set(leadBar, { scaleX: 0, transformOrigin: "left center" });
  }
  if (progressBar) {
    gsap.set(progressBar, { scaleX: 0, transformOrigin: "left center" });
  }

  cards.forEach((card) => {
    if (!card) return;
    gsap.set(card, {
      opacity: 0,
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
    gsap.set(wm, { opacity: 0, y: 22 });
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

  const cardReveals = nodes.map((_, i) => buildCardSpringReveal(i));
  const revealed = nodes.map(() => false);

  // 1. Entrance for Card 0: leading line shoots in from left -> touches Dot 0 -> springs Card 0
  const entryTl = gsap.timeline({ paused: true });

  if (leadBar) {
    entryTl.to(leadBar, {
      scaleX: 1,
      duration: 0.42,
      ease: "power2.inOut",
      onComplete: () => {
        if (!revealed[0]) {
          revealed[0] = true;
          cardReveals[0].timeScale(1).play();
        }
      },
    });
  }

  ScrollTrigger.create({
    id: "experience-entry-reveal",
    trigger: section,
    start: "top 45%",
    onEnter: () => {
      entryTl.timeScale(1).play();
    },
    onEnterBack: () => {
      entryTl.timeScale(1).play();
    },
    onLeaveBack: () => {
      if (revealed[0]) {
        revealed[0] = false;
        cardReveals[0].timeScale(1.6).reverse();
      }
      entryTl.timeScale(1.5).reverse();
    },
  });

  // 2. Pinned Horizontal-Scroll Timeline for Card 0 -> Card 1 -> Card 2 ...
  const holdDur = 0.28;
  const glideDur = 0.85;
  const touchTimes: number[] = [0];

  let cursor = holdDur;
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
      end: () =>
        `+=${Math.max(measure().totalSpan * 1.05, window.innerHeight * 2.0)}`,
      scrub: 0.7,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onRefreshInit: () => {
        gsap.set(track, { clearProps: "x" });
      },
      onRefresh: () => {
        measure();
      },
      onUpdate: (self) => {
        const currentTime = self.progress * totalDuration;
        for (let i = 1; i < nodes.length; i++) {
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

  // Initial hold on Card 0 (anchors track at xFor(0) across resize)
  tl.fromTo(
    track,
    { x: () => measure().xFor(0) },
    { x: () => measure().xFor(0), duration: holdDur, ease: "none" },
    0
  );

  // Build horizontal glides & exact 1:1 axis line extensions between dots
  let segCursor = holdDur;
  for (let i = 1; i < nodes.length; i++) {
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
          duration: glideDur,
          ease: "none",
        },
        segCursor
      );
    }

    // Hold at Dot i after touch so user enjoys the spring-jiggle reveal & reads the card
    const touchAt = segCursor + glideDur;
    tl.to({}, { duration: holdDur }, touchAt);
    segCursor = touchAt + holdDur;
  }

  return tl;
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
      "[data-timeline-card], [data-timeline-label], [data-timeline-watermark], [data-timeline-dot]"
    ),
    { opacity: 1, y: 0, x: 0, scale: 1, scaleX: 1, scaleY: 1, rotation: 0 }
  );
  gsap.set(scopeEl.querySelectorAll("[data-timeline-stem]"), { scaleY: 1 });
  gsap.set(
    scopeEl.querySelectorAll("[data-timeline-lead], [data-timeline-progress]"),
    { scaleX: 1 }
  );
}
