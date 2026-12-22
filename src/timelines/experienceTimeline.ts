import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Builds the standalone pinned horizontal-scroll GSAP timeline
 * for the Work Experience section (left -> right progression).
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

  const progressBar = scopeEl.querySelector<HTMLElement>(
    "[data-timeline-progress]"
  );
  const cards = nodes.map((n) =>
    n.querySelector<HTMLElement>("[data-timeline-card]")
  );
  const watermarks = nodes.map((n) =>
    n.querySelector<HTMLElement>("[data-timeline-watermark]")
  );
  const labels = nodes.map((n) =>
    n.querySelector<HTMLElement>("[data-timeline-label]")
  );

  const measure = () => {
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const viewportCenter = viewport.clientWidth / 2;

    const firstCenter = first.offsetLeft + first.offsetWidth / 2;
    const lastCenter = last.offsetLeft + last.offsetWidth / 2;

    const startX = viewportCenter - firstCenter;
    const endX = viewportCenter - lastCenter;
    const travel = Math.abs(endX - startX);

    // Position the active progress segment directly between first and last dots
    if (progressBar) {
      gsap.set(progressBar, {
        left: firstCenter,
        width: Math.max(0, lastCenter - firstCenter),
      });
    }

    return { startX, endX, travel };
  };

  const initial = measure();

  // Place track at first milestone before scroll begins
  gsap.set(track, { x: initial.startX });
  if (progressBar) {
    gsap.set(progressBar, { scaleX: 0, transformOrigin: "left center" });
  }

  // Initial focus states: milestone 0 active, upcoming milestones softly receded
  cards.forEach((card, i) => {
    if (!card) return;
    gsap.set(card, {
      opacity: i === 0 ? 1 : 0.42,
      y: i === 0 ? 0 : 12,
      scale: i === 0 ? 1 : 0.96,
    });
  });

  labels.forEach((label, i) => {
    if (!label) return;
    gsap.set(label, { opacity: i === 0 ? 1 : 0.45 });
  });

  watermarks.forEach((wm, i) => {
    if (!wm) return;
    gsap.set(wm, {
      x: i === 0 ? 0 : 44,
      opacity: i === 0 ? 1 : 0.35,
    });
  });

  const totalDuration = Math.max(1, nodes.length - 1);

  const tl = gsap.timeline({
    scrollTrigger: {
      id: "experience-horizontal-timeline",
      trigger: section,
      pin: section,
      start: "top top",
      end: () => `+=${Math.max(measure().travel * 0.9, window.innerHeight * 1.6)}`,
      scrub: 0.75,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onRefreshInit: () => {
        gsap.set(track, { clearProps: "transform" });
      },
    },
  });

  // 1. Primary left-to-right horizontal track glide (linear ease required for 1:1 scroll feel)
  tl.fromTo(
    track,
    { x: () => measure().startX },
    {
      x: () => measure().endX,
      duration: totalDuration,
      ease: "none",
    },
    0
  );

  // 2. Active horizontal axis progress line connecting dot-to-dot in sync
  if (progressBar) {
    tl.fromTo(
      progressBar,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: totalDuration,
        ease: "none",
      },
      0
    );
  }

  // 3. Per-milestone card focus & subtle date-watermark parallax as each card crosses center
  if (nodes.length > 1) {
    nodes.forEach((_, index) => {
      const card = cards[index];
      const label = labels[index];
      const wm = watermarks[index];
      const peak = index; // each milestone peaks at t = index (0, 1, 2, ...)

      // Approach into focus (from previous milestone to current peak)
      if (index > 0) {
        const approachStart = Math.max(0, peak - 0.72);
        const approachDur = peak - approachStart;

        if (card) {
          tl.to(
            card,
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: approachDur,
              ease: "power2.out",
            },
            approachStart
          );
        }
        if (label) {
          tl.to(
            label,
            {
              opacity: 1,
              duration: approachDur,
              ease: "power2.out",
            },
            approachStart
          );
        }
        if (wm) {
          tl.to(
            wm,
            {
              x: 0,
              opacity: 1,
              duration: approachDur,
              ease: "none",
            },
            approachStart
          );
        }
      }

      // Soften out of focus (from current peak toward next milestone)
      if (index < nodes.length - 1) {
        const leaveStart = peak + 0.14;
        const leaveDur = 0.68;

        if (card) {
          tl.to(
            card,
            {
              opacity: 0.42,
              y: 12,
              scale: 0.96,
              duration: leaveDur,
              ease: "power2.in",
            },
            leaveStart
          );
        }
        if (label) {
          tl.to(
            label,
            {
              opacity: 0.45,
              duration: leaveDur,
              ease: "power2.in",
            },
            leaveStart
          );
        }
        if (wm) {
          tl.to(
            wm,
            {
              x: -44,
              opacity: 0.35,
              duration: leaveDur,
              ease: "none",
            },
            leaveStart
          );
        }
      }
    });
  }

  return tl;
}

/**
 * Fallback layout for users who prefer reduced motion:
 * keeps all cards crisp and allows native horizontal scrolling without pinning.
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
      "[data-timeline-card], [data-timeline-label], [data-timeline-watermark]"
    ),
    { opacity: 1, y: 0, x: 0, scale: 1 }
  );
}
