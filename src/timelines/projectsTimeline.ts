import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SectionTimelineResult } from "../components/SectionTimeline";

gsap.registerPlugin(ScrollTrigger);

/**
 * Standalone pinned vertical-reel GSAP timeline for the Projects section.
 *
 * Choreography:
 * - Pins #projects and glides the left vertical showcase card reel smoothly through
 *   all 3 projects (01 -> 02 -> 03), keeping neighboring cards subtly peeking above & below.
 * - Active center card stays sharp at 1.0 scale/opacity while previous & next cards
 *   soften into depth (dimmed opacity, slight scale down, whisper blur).
 * - Whenever the active project changes, the outgoing project name fades upward cleanly
 *   and the next project name reveals letter-by-letter with a staggered GSAP animation
 *   while the counter rolls and the connector dot pulses to the new accent color.
 */
export function createProjectsTimeline(
  scopeEl: HTMLElement
): SectionTimelineResult {
  const section = scopeEl.querySelector<HTMLElement>("[data-projects-section]");
  const reelViewport = scopeEl.querySelector<HTMLElement>(
    "[data-projects-reel-viewport]"
  );
  const track = scopeEl.querySelector<HTMLElement>(
    "[data-projects-reel-track]"
  );
  const cards = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-project-card]")
  );
  const rightPanel = scopeEl.querySelector<HTMLElement>(
    "[data-projects-right-panel]"
  );
  const counterSlots = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-project-counter-slot]")
  );
  const titleSlots = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-project-title-slot]")
  );

  if (!section || !reelViewport || !track || cards.length === 0) return;

  const count = cards.length;

  // Dynamically measure each naturally-sized card's vertical center relative to the track.
  // offsetTop / offsetHeight stay unaffected by GSAP scale transforms.
  let cardCenters: number[] = [];
  const measureCardCenters = () => {
    cardCenters = cards.map((card) => card.offsetTop + card.offsetHeight / 2);
  };
  measureCardCenters();

  const getTrackY = (activeFloat: number): number => {
    if (cardCenters.length === 0) return 0;
    const clamped = Math.max(0, Math.min(count - 1, activeFloat));
    const lower = Math.floor(clamped);
    const upper = Math.min(count - 1, Math.ceil(clamped));
    const t = clamped - lower;
    const centerY = gsap.utils.interpolate(
      cardCenters[lower],
      cardCenters[upper],
      t
    );
    return -centerY;
  };

  const rootStyles = getComputedStyle(document.documentElement);
  const resolveAccent = (el: HTMLElement): string => {
    const name = el.dataset.accent;
    if (name) {
      const val = rootStyles.getPropertyValue(`--color-${name}`).trim();
      if (val) return val;
    }
    return rootStyles.getPropertyValue("--color-purple").trim() || "#7b57f0";
  };

  const projectAccents = cards.map(resolveAccent);

  // Depth-of-field styling on the vertical card reel:
  // - Previous cards (above active) vanish cleanly to opacity: 0 before reaching "My Projects"
  // - Active card stays sharp at 1.0 scale/opacity
  // - Upcoming next card below peeks softly into view
  const applyReelDepth = (activeFloat: number) => {
    cards.forEach((card, idx) => {
      const delta = idx - activeFloat; // < 0 = previous (above), 0 = active, > 0 = upcoming (below)

      if (delta < -0.04) {
        const upProgress = Math.min(1, Math.abs(delta) / 0.55);
        const opacity = upProgress >= 0.98 ? 0 : gsap.utils.interpolate(1, 0, upProgress);
        const scale = gsap.utils.interpolate(1, 0.92, upProgress);
        gsap.set(card, {
          opacity,
          scale,
          visibility: opacity === 0 ? "hidden" : "visible",
          transformOrigin: "center center",
        });
        card.style.filter = "";
        return;
      }

      const clamped = Math.min(Math.max(0, delta), 1.5);
      const opacity =
        clamped < 0.04
          ? 1
          : gsap.utils.interpolate(1, 0.32, Math.min(1, clamped));
      const scale =
        clamped < 0.04
          ? 1
          : gsap.utils.interpolate(1, 0.94, Math.min(1, clamped));
      const blurPx =
        clamped < 0.14
          ? 0
          : gsap.utils.interpolate(0, 2.0, Math.min(1, (clamped - 0.14) / 0.86));

      gsap.set(card, {
        opacity,
        scale,
        visibility: "visible",
        transformOrigin: "center center",
      });
      card.style.filter = blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : "";
    });
  };

  // Outgoing title fades upward; incoming title reveals letter-by-letter with stagger
  let currentIdx = -1;
  const setActiveProject = (nextIdx: number, immediate = false) => {
    const clamped = Math.max(0, Math.min(count - 1, nextIdx));
    if (clamped === currentIdx) return;

    const prevIdx = currentIdx;
    currentIdx = clamped;

    if (rightPanel) {
      rightPanel.style.setProperty("--project-accent", projectAccents[clamped]);
    }

    if (immediate) {
      counterSlots.forEach((el, idx) => {
        gsap.set(el, { opacity: idx === clamped ? 1 : 0, y: 0 });
      });
      titleSlots.forEach((slot, idx) => {
        const isActive = idx === clamped;
        const letters = slot.querySelectorAll("[data-project-letter]");
        gsap.set(slot, {
          opacity: isActive ? 1 : 0,
          y: 0,
          pointerEvents: isActive ? "auto" : "none",
        });
        gsap.set(letters, {
          opacity: isActive ? 1 : 0,
          y: 0,
          rotation: 0,
        });
      });
      return;
    }

    // Counter transition: previous fades upward, next rises smoothly into view
    counterSlots.forEach((el, idx) => {
      gsap.killTweensOf(el);
      if (idx === clamped) {
        gsap.fromTo(
          el,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.42, delay: 0.08, ease: "power3.out" }
        );
      } else if (idx === prevIdx) {
        gsap.to(el, {
          y: -16,
          opacity: 0,
          duration: 0.24,
          ease: "power2.in",
        });
      } else {
        gsap.set(el, { opacity: 0, y: 16 });
      }
    });

    // Title transition: outgoing name fades away upward -> next name reveals staggered letter-by-letter
    titleSlots.forEach((slot, idx) => {
      const letters = slot.querySelectorAll("[data-project-letter]");
      gsap.killTweensOf(slot);
      gsap.killTweensOf(letters);

      if (idx === prevIdx) {
        gsap.set(slot, { pointerEvents: "none" });
        gsap.to(slot, {
          y: -26,
          opacity: 0,
          duration: 0.26,
          ease: "power2.in",
        });
      } else if (idx === clamped) {
        gsap.set(slot, { y: 0, opacity: 1, pointerEvents: "auto" });
        gsap.fromTo(
          letters,
          { y: 26, opacity: 0, rotation: 3 },
          {
            y: 0,
            opacity: 1,
            rotation: 0,
            duration: 0.56,
            delay: 0.14,
            stagger: 0.024,
            ease: "expo.out",
            clearProps: "transform",
          }
        );
      } else {
        gsap.set(slot, { opacity: 0, y: 0, pointerEvents: "none" });
        gsap.set(letters, { opacity: 0, y: 26, rotation: 3 });
      }
    });
  };

  // Initial state at Project 01
  const state = { activeIndex: 0 };
  gsap.set(track, { y: getTrackY(0) });
  applyReelDepth(0);
  setActiveProject(0, true);

  const holdDur = 0.3;
  const glideDur = 0.65;

  const tl = gsap.timeline({
    scrollTrigger: {
      id: "projects-reel-timeline",
      trigger: section,
      pin: section,
      start: "top top",
      end: () => `+=${Math.round(window.innerHeight * 2.1)}`,
      scrub: 0.7,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onRefresh: () => {
        measureCardCenters();
        gsap.set(track, { y: getTrackY(state.activeIndex) });
      },
    },
  });

  let cursor = holdDur;
  tl.to({}, { duration: holdDur }, 0);

  for (let i = 1; i < count; i++) {
    tl.to(
      state,
      {
        activeIndex: i,
        duration: glideDur,
        ease: "power2.inOut",
        onUpdate: () => {
          gsap.set(track, { y: getTrackY(state.activeIndex) });
          applyReelDepth(state.activeIndex);
          setActiveProject(Math.round(state.activeIndex));
        },
      },
      cursor
    );

    cursor += glideDur;
    tl.to({}, { duration: holdDur }, cursor);
    cursor += holdDur;
  }

  return {
    timeline: tl,
    cleanup: () => {
      cards.forEach((card) => {
        card.style.filter = "";
      });
      counterSlots.forEach((el) => gsap.killTweensOf(el));
      titleSlots.forEach((slot) => {
        gsap.killTweensOf(slot);
        gsap.killTweensOf(slot.querySelectorAll("[data-project-letter]"));
      });
    },
  };
}

/**
 * Fallback for prefers-reduced-motion: displays Project 01 cleanly with no pinning or motion.
 */
export function applyProjectsReducedMotion(scopeEl: HTMLElement): void {
  const track = scopeEl.querySelector<HTMLElement>(
    "[data-projects-reel-track]"
  );
  const cards = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-project-card]")
  );
  const counterSlots = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-project-counter-slot]")
  );
  const titleSlots = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-project-title-slot]")
  );

  if (track && cards[0]) {
    gsap.set(track, { y: -(cards[0].offsetTop + cards[0].offsetHeight / 2) });
  }

  cards.forEach((card, idx) => {
    card.style.filter = "";
    gsap.set(card, {
      opacity: idx === 0 ? 1 : 0.3,
      scale: idx === 0 ? 1 : 0.94,
    });
  });

  counterSlots.forEach((el, idx) => {
    gsap.set(el, { opacity: idx === 0 ? 1 : 0, y: 0 });
  });

  titleSlots.forEach((slot, idx) => {
    const isActive = idx === 0;
    gsap.set(slot, {
      opacity: isActive ? 1 : 0,
      y: 0,
      pointerEvents: isActive ? "auto" : "none",
    });
    gsap.set(slot.querySelectorAll("[data-project-letter]"), {
      opacity: isActive ? 1 : 0,
      y: 0,
      rotation: 0,
    });
  });
}
