import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SectionTimelineResult } from "../components/SectionTimeline";

gsap.registerPlugin(ScrollTrigger);

/**
 * Standalone pinned scroll GSAP timeline for the Skills section.
 *
 * Choreography:
 * - Pins #skills and scrubs the vertical category roller smoothly through
 *   Core Tech Stack -> Frontend & Web -> Mobile & State -> Backend & DBs -> Quality & Cloud.
 * - Each item sharpens and scales to 1.0 as it centers inside the floating pill window,
 *   while neighboring items smoothly soften in opacity, scale, and optical blur.
 * - The pill dynamically hugs the active label's width and tints to its palette accent.
 * - The right-side skill graph card swaps cleanly and animates its horizontal bars
 *   from 0 -> target proficiency in sync with each active category.
 */
export function createSkillsTimeline(
  scopeEl: HTMLElement
): SectionTimelineResult {
  const section = scopeEl.querySelector<HTMLElement>("[data-skills-section]");
  const rollerViewport = scopeEl.querySelector<HTMLElement>(
    "[data-skills-roller-viewport]"
  );
  const track = scopeEl.querySelector<HTMLElement>(
    "[data-skills-roller-track]"
  );
  const pill = scopeEl.querySelector<HTMLElement>("[data-skills-pill]");
  const items = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-skills-item]")
  );
  const labels = items.map((el) =>
    el.querySelector<HTMLElement>("[data-skills-item-label]")
  );
  const cardGroups = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-skills-card-group]")
  );

  if (!section || !rollerViewport || !track || items.length === 0) return;

  const rowHeight = Number(rollerViewport.dataset.rowHeight) || 76;
  const count = items.length;

  const rootStyles = getComputedStyle(document.documentElement);
  const resolveAccent = (el: HTMLElement): string => {
    const name = el.dataset.accent;
    if (name) {
      const val = rootStyles.getPropertyValue(`--color-${name}`).trim();
      if (val) return val;
    }
    return rootStyles.getPropertyValue("--color-green").trim() || "#3ea83e";
  };
  const itemAccents = items.map(resolveAccent);

  const measurePillWidths = () =>
    labels.map((label) => {
      if (!label) return 260;
      const rect = label.getBoundingClientRect();
      return Math.max(190, Math.round(rect.width + 18));
    });

  let pillWidths = measurePillWidths();

  // Apply optical barrel-wheel depth (opacity, scale, soft blur) from distance to active index
  const applyWheelVisuals = (activeFloat: number) => {
    items.forEach((item, idx) => {
      const dist = Math.abs(idx - activeFloat);
      const clampedDist = Math.min(dist, 2.5);

      const opacity =
        clampedDist < 0.05
          ? 1
          : clampedDist <= 1
            ? gsap.utils.interpolate(1, 0.44, clampedDist)
            : gsap.utils.interpolate(0.44, 0.14, Math.min(1, clampedDist - 1));

      const scale =
        clampedDist < 0.05
          ? 1
          : clampedDist <= 1
            ? gsap.utils.interpolate(1, 0.92, clampedDist)
            : gsap.utils.interpolate(0.92, 0.85, Math.min(1, clampedDist - 1));

      const blurPx =
        clampedDist < 0.18
          ? 0
          : clampedDist <= 1
            ? gsap.utils.interpolate(0, 0.7, (clampedDist - 0.18) / 0.82)
            : gsap.utils.interpolate(0.7, 2.8, Math.min(1, clampedDist - 1));

      gsap.set(item, { opacity, scale });
      item.style.filter = blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : "";
    });

    // Interpolate pill width smoothly between adjacent categories
    if (pill && pillWidths.length > 0) {
      const lo = Math.max(0, Math.min(count - 1, Math.floor(activeFloat)));
      const hi = Math.max(0, Math.min(count - 1, Math.ceil(activeFloat)));
      const frac = activeFloat - lo;
      const w = gsap.utils.interpolate(pillWidths[lo], pillWidths[hi], frac);
      pill.style.width = `${Math.round(w)}px`;

      const nearest = Math.round(activeFloat);
      const accent = itemAccents[Math.max(0, Math.min(count - 1, nearest))];
      pill.style.setProperty("--pill-accent", accent);
    }
  };

  // Helper to animate the horizontal skill bars inside a given category group
  const animateBarsIn = (group: HTMLElement) => {
    const bars = Array.from(
      group.querySelectorAll<HTMLElement>("[data-skill-bar]")
    );
    const values = Array.from(
      group.querySelectorAll<HTMLElement>("[data-skill-value]")
    );

    gsap.killTweensOf(bars);
    gsap.killTweensOf(values);

    bars.forEach((bar, i) => {
      const targetScale = (Number(bar.dataset.level) || 0) / 100;
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: targetScale,
          duration: 0.68,
          delay: 0.06 + i * 0.055,
          ease: "expo.out",
        }
      );
    });

    gsap.fromTo(
      values,
      { opacity: 0, x: -6 },
      {
        opacity: 1,
        x: 0,
        duration: 0.38,
        stagger: 0.055,
        delay: 0.18,
        ease: "power2.out",
      }
    );
  };

  // Show active skill graph card cleanly with bar-sweep animation
  let currentGroupIdx = -1;
  let hasEnteredSection = false;

  const setActiveCardGroup = (nextIdx: number, immediate = false) => {
    const clamped = Math.max(0, Math.min(cardGroups.length - 1, nextIdx));
    if (clamped === currentGroupIdx) return;
    currentGroupIdx = clamped;

    cardGroups.forEach((group, idx) => {
      const card = group.querySelector("[data-skills-empty-card]");
      const bars = group.querySelectorAll<HTMLElement>("[data-skill-bar]");
      const values = group.querySelectorAll<HTMLElement>("[data-skill-value]");
      const isActive = idx === clamped;

      if (immediate) {
        gsap.set(group, {
          opacity: isActive ? 1 : 0,
          pointerEvents: isActive ? "auto" : "none",
        });
        if (card) {
          gsap.set(card, { y: isActive ? 0 : 18, scale: isActive ? 1 : 0.96 });
        }
        gsap.set(bars, { scaleX: 0 });
        gsap.set(values, { opacity: 0, x: -6 });
        return;
      }

      gsap.killTweensOf(group);
      if (card) gsap.killTweensOf(card);
      gsap.killTweensOf(bars);
      gsap.killTweensOf(values);

      if (isActive) {
        gsap.set(group, { pointerEvents: "auto" });
        gsap.to(group, {
          opacity: 1,
          duration: 0.28,
          ease: "power2.out",
        });
        if (card) {
          gsap.fromTo(
            card,
            { y: 16, scale: 0.97 },
            {
              y: 0,
              scale: 1,
              duration: 0.42,
              ease: "back.out(1.35)",
            }
          );
        }
        animateBarsIn(group);
      } else {
        gsap.set(group, { pointerEvents: "none" });
        gsap.to(group, {
          opacity: 0,
          duration: 0.2,
          ease: "power2.in",
        });
      }
    });
  };

  // Initial state at index 0 (Core Tech Stack)
  const state = { activeIndex: 0 };
  gsap.set(track, { y: 0 });
  applyWheelVisuals(0);
  setActiveCardGroup(0, true);

  // Sweep in the initial category's graph bars when #skills enters the viewport
  ScrollTrigger.create({
    id: "skills-entry-bars",
    trigger: section,
    start: "top 55%",
    onEnter: () => {
      if (!hasEnteredSection && cardGroups[currentGroupIdx]) {
        hasEnteredSection = true;
        animateBarsIn(cardGroups[currentGroupIdx]);
      }
    },
    onEnterBack: () => {
      if (!hasEnteredSection && cardGroups[currentGroupIdx]) {
        hasEnteredSection = true;
        animateBarsIn(cardGroups[currentGroupIdx]);
      }
    },
  });

  // Build stepped timeline (brief hold on each category -> smooth roll to next)
  const holdDur = 0.24;
  const rollDur = 0.52;

  const tl = gsap.timeline({
    scrollTrigger: {
      id: "skills-roller-timeline",
      trigger: section,
      pin: section,
      start: "top top",
      end: () => `+=${Math.round(window.innerHeight * 2.4)}`,
      scrub: 0.65,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onRefresh: () => {
        pillWidths = measurePillWidths();
        applyWheelVisuals(state.activeIndex);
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
        duration: rollDur,
        ease: "power2.inOut",
        onUpdate: () => {
          gsap.set(track, { y: -state.activeIndex * rowHeight });
          applyWheelVisuals(state.activeIndex);
          setActiveCardGroup(Math.round(state.activeIndex));
        },
      },
      cursor
    );

    cursor += rollDur;
    tl.to({}, { duration: holdDur }, cursor);
    cursor += holdDur;
  }

  return {
    timeline: tl,
    cleanup: () => {
      items.forEach((item) => {
        item.style.filter = "";
      });
    },
  };
}

/**
 * Fallback for prefers-reduced-motion: keeps first category and its skill graph immediately visible.
 */
export function applySkillsReducedMotion(scopeEl: HTMLElement): void {
  const items = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-skills-item]")
  );
  const cardGroups = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-skills-card-group]")
  );

  items.forEach((item, idx) => {
    item.style.filter = "";
    gsap.set(item, {
      opacity: idx === 0 ? 1 : 0.4,
      scale: idx === 0 ? 1 : 0.92,
    });
  });

  cardGroups.forEach((group, idx) => {
    gsap.set(group, {
      opacity: idx === 0 ? 1 : 0,
      pointerEvents: idx === 0 ? "auto" : "none",
    });
    gsap.set(group.querySelectorAll("[data-skills-empty-card]"), {
      y: 0,
      scale: 1,
    });
    group.querySelectorAll<HTMLElement>("[data-skill-bar]").forEach((bar) => {
      gsap.set(bar, { scaleX: (Number(bar.dataset.level) || 0) / 100 });
    });
    gsap.set(group.querySelectorAll("[data-skill-value]"), {
      opacity: 1,
      x: 0,
    });
  });
}
