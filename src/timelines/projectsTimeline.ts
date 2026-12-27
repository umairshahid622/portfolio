import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SectionTimelineResult } from "../components/SectionTimeline";

gsap.registerPlugin(ScrollTrigger);

/**
 * Standalone pinned hybrid GSAP timeline for the Projects section:
 *
 * - Act 0 (0.00 -> 0.28, SCRUBBED WITH SCROLL):
 *   Top & bottom halves of "PROJECTS" slide together in sync with scroll,
 *   the purple razor cut line draws horizontally across, and both halves slice
 *   vertically apart off-screen as the user keeps scrolling.
 *
 * - Acts 1–3 (0.28 -> 1.00, SNAP SCROLLING + REAL-TIME REVEALS):
 *   Once the sliced intro clears and Project 01 reveals, switching between
 *   01 Perfumora, 02 Personal AI Educator, and 03 Smart Diet App snaps cleanly
 *   one project per wheel flick (using instant-behavior GSAP scroll interpolation
 *   so it never fights CSS `scroll-behavior: smooth`), playing each slide's full
 *   reveal/exit animation in real time.
 *   - Scrolling up past Project 01 smoothly hands control back to the scrubbed
 *     "PROJECTS" curtain so it re-merges in reverse.
 *   - Scrolling down past Project 03 continues naturally into #contact.
 */
export function createProjectsTimeline(
  scopeEl: HTMLElement
): SectionTimelineResult {
  const section = scopeEl.querySelector<HTMLElement>("[data-projects-section]");
  const intro = scopeEl.querySelector<HTMLElement>("[data-projects-intro]");
  const sliceTop = scopeEl.querySelector<HTMLElement>(
    "[data-projects-slice-top]"
  );
  const sliceBottom = scopeEl.querySelector<HTMLElement>(
    "[data-projects-slice-bottom]"
  );
  const cutLine = scopeEl.querySelector<HTMLElement>(
    "[data-projects-cut-line]"
  );
  const slides = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-project-slide]")
  );

  if (!section || slides.length === 0) return;

  const count = slides.length;
  const INTRO_END = 0.28;
  const SNAP_SPAN = 1 - INTRO_END;
  // Exact anchor points inside the snapped zone [0.28, 1.00]
  const SNAP_PROGRESS = slides.map(
    (_, idx) => INTRO_END + ((idx + 0.5) / count) * SNAP_SPAN
  );

  const getSliceOffset = () => Math.min(260, Math.round(window.innerWidth * 0.22));
  const getSplitDistance = () =>
    Math.round(Math.max(window.innerHeight * 0.56, 360));

  const getSnapIndexFromProgress = (progress: number): number => {
    if (count <= 1) return 0;
    const normalized = (progress - INTRO_END) / SNAP_SPAN;
    const raw = Math.floor(normalized * count);
    return Math.max(0, Math.min(count - 1, raw));
  };

  // Helper to reset a slide back to its hidden pre-reveal pose
  const resetSlideHidden = (slide: HTMLElement) => {
    const meta = slide.querySelector("[data-slide-meta]");
    const title = slide.querySelector("[data-slide-title]");
    const titleLines = slide.querySelectorAll("[data-slide-title-line]");
    const trailingWords =
      titleLines.length > 1
        ? titleLines[1].querySelectorAll("[data-slide-title-word]")
        : null;
    const highlightBox = slide.querySelector("[data-highlight-box]");
    const highlightLetters = slide.querySelectorAll("[data-highlight-letter]");
    const indexEl = slide.querySelector("[data-slide-index]");
    const tagline = slide.querySelector("[data-slide-tagline]");
    const ticker = slide.querySelector("[data-slide-ticker]");
    const rows = slide.querySelectorAll("[data-slide-row]");
    const rowBars = slide.querySelectorAll("[data-slide-row-bar]");

    gsap.killTweensOf([slide, meta, title, highlightBox, indexEl, tagline, ticker]);
    gsap.killTweensOf(titleLines);
    if (trailingWords) gsap.killTweensOf(trailingWords);
    gsap.killTweensOf(highlightLetters);
    gsap.killTweensOf(rows);
    gsap.killTweensOf(rowBars);

    gsap.set(slide, { autoAlpha: 0, pointerEvents: "none" });
    if (meta) gsap.set(meta, { opacity: 0, y: -12 });
    if (title) gsap.set(title, { opacity: 0, y: 44 });
    if (titleLines.length > 0) gsap.set(titleLines, { opacity: 0, y: 26 });
    if (trailingWords && trailingWords.length > 0) {
      gsap.set(trailingWords, { opacity: 0, x: 38 });
    }
    if (highlightBox) {
      gsap.set(highlightBox, { scaleX: 0, transformOrigin: "left center" });
    }
    if (highlightLetters.length > 0) {
      gsap.set(highlightLetters, { opacity: 0, x: -10 });
    }
    if (indexEl) gsap.set(indexEl, { opacity: 0, x: -72, scale: 0.92 });
    if (tagline) gsap.set(tagline, { opacity: 0, y: 14 });
    if (ticker) {
      gsap.set(ticker, { scaleX: 0, opacity: 1, transformOrigin: "left center" });
    }
    if (rows.length > 0) gsap.set(rows, { opacity: 0, y: 20 });
    if (rowBars.length > 0) {
      gsap.set(rowBars, { scaleY: 0, transformOrigin: "top center" });
    }
  };

  const buildSlideRevealTl = (slide: HTMLElement): gsap.core.Timeline => {
    const meta = slide.querySelector("[data-slide-meta]");
    const title = slide.querySelector("[data-slide-title]");
    const titleLines = slide.querySelectorAll("[data-slide-title-line]");
    const highlightBox = slide.querySelector("[data-highlight-box]");
    const highlightLetters = slide.querySelectorAll("[data-highlight-letter]");
    const indexEl = slide.querySelector("[data-slide-index]");
    const tagline = slide.querySelector("[data-slide-tagline]");
    const ticker = slide.querySelector("[data-slide-ticker]");
    const rows = slide.querySelectorAll("[data-slide-row]");
    const rowBars = slide.querySelectorAll("[data-slide-row-bar]");

    resetSlideHidden(slide);
    const tl = gsap.timeline();

    tl.set(slide, { autoAlpha: 1, pointerEvents: "auto" }, 0);

    if (meta) {
      tl.to(meta, { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" }, 0);
    }
    if (title) {
      tl.to(
        title,
        { opacity: 1, y: 0, duration: 0.42, ease: "expo.out" },
        0.04
      );
    }
    if (titleLines.length > 0) {
      tl.to(
        titleLines,
        {
          opacity: 1,
          y: 0,
          duration: 0.36,
          stagger: 0.08,
          ease: "power3.out",
        },
        0.04
      );
    }
    // Iconic left-to-right stamp box reveal with sequential white letter reveal (e.g., [AI] in Project 02)
    if (highlightBox) {
      tl.set(highlightBox, { transformOrigin: "left center" }, 0.14);
      tl.to(
        highlightBox,
        {
          scaleX: 1,
          duration: 0.4,
          ease: "power3.inOut",
        },
        0.16
      );
    }
    if (highlightLetters.length > 0) {
      tl.to(
        highlightLetters,
        {
          opacity: 1,
          x: 0,
          duration: 0.28,
          stagger: 0.09,
          ease: "power2.out",
        },
        0.26
      );
    }
    // Slide trailing word ("EDUCATOR.") smoothly from slightly right as [AI] stamps into place
    if (titleLines.length > 1) {
      const trailingWords = titleLines[1].querySelectorAll(
        "[data-slide-title-word]"
      );
      if (trailingWords.length > 0) {
        tl.to(
          trailingWords,
          { x: 0, opacity: 1, duration: 0.46, ease: "power3.out" },
          0.18
        );
      }
    }
    if (indexEl) {
      tl.to(
        indexEl,
        { opacity: 1, scale: 1, duration: 0.24, ease: "power2.out" },
        0.06
      );
      tl.to(indexEl, { x: 0, duration: 0.48, ease: "power3.out" }, 0.1);
    }
    if (tagline) {
      tl.to(
        tagline,
        { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
        0.22
      );
    }
    if (ticker) {
      tl.set(ticker, { transformOrigin: "left center" }, 0.28);
      tl.to(
        ticker,
        { scaleX: 1, duration: 0.44, ease: "power3.inOut" },
        0.3
      );
    }
    if (rows.length > 0) {
      tl.to(
        rows,
        {
          opacity: 1,
          y: 0,
          duration: 0.34,
          stagger: 0.08,
          ease: "power2.out",
        },
        0.44
      );
    }
    if (rowBars.length > 0) {
      tl.to(
        rowBars,
        {
          scaleY: 1,
          duration: 0.28,
          stagger: 0.08,
          ease: "power3.out",
        },
        0.48
      );
    }

    return tl;
  };

  const buildSlideExitTl = (
    slide: HTMLElement,
    direction: 1 | -1
  ): gsap.core.Timeline => {
    const meta = slide.querySelector("[data-slide-meta]");
    const title = slide.querySelector("[data-slide-title]");
    const highlightBox = slide.querySelector("[data-highlight-box]");
    const highlightLetters = slide.querySelectorAll("[data-highlight-letter]");
    const indexEl = slide.querySelector("[data-slide-index]");
    const tagline = slide.querySelector("[data-slide-tagline]");
    const ticker = slide.querySelector("[data-slide-ticker]");
    const rows = slide.querySelectorAll("[data-slide-row]");

    const yOut = direction === 1 ? -24 : 24;
    const tl = gsap.timeline();

    tl.set(slide, { pointerEvents: "none" }, 0);
    if (highlightLetters.length > 0) {
      tl.to(
        highlightLetters,
        { opacity: 0, duration: 0.12, ease: "power2.in" },
        0
      );
    }
    if (highlightBox) {
      tl.set(highlightBox, { transformOrigin: "right center" }, 0.02);
      tl.to(highlightBox, { scaleX: 0, duration: 0.2, ease: "power2.in" }, 0.02);
    }
    if (rows.length > 0) {
      tl.to(
        rows,
        {
          opacity: 0,
          y: yOut * 0.7,
          duration: 0.2,
          stagger: 0.03,
          ease: "power2.in",
        },
        0
      );
    }
    if (ticker) {
      tl.set(
        ticker,
        { transformOrigin: direction === 1 ? "right center" : "left center" },
        0.02
      );
      tl.to(ticker, { scaleX: 0, duration: 0.24, ease: "power3.in" }, 0.02);
    }
    if (tagline) {
      tl.to(
        tagline,
        { opacity: 0, y: yOut * 0.5, duration: 0.18, ease: "power2.in" },
        0.04
      );
    }
    if (title) {
      tl.to(
        title,
        { opacity: 0, y: yOut, duration: 0.22, ease: "power2.in" },
        0.04
      );
    }
    if (indexEl) {
      tl.to(
        indexEl,
        { opacity: 0, y: yOut * 0.8, duration: 0.2, ease: "power2.in" },
        0.04
      );
    }
    if (meta) {
      tl.to(
        meta,
        { opacity: 0, y: yOut * 0.4, duration: 0.16, ease: "power2.in" },
        0.05
      );
    }
    tl.set(slide, { autoAlpha: 0 }, 0.26);

    return tl;
  };

  // Initialize hidden state for all project slides
  slides.forEach(resetSlideHidden);

  // -------------------------------------------------------------------------
  // SCRUBBED MASTER TIMELINE (Drives Act 0 "PROJECTS" Merge -> Cut -> Split)
  // Timeline spans 0.00 -> 1.00 normalized to match ScrollTrigger progress 1:1
  // -------------------------------------------------------------------------
  if (intro) gsap.set(intro, { autoAlpha: 1 });
  if (sliceTop) gsap.set(sliceTop, { x: -getSliceOffset(), y: 0, opacity: 1 });
  if (sliceBottom) gsap.set(sliceBottom, { x: getSliceOffset(), y: 0, opacity: 1 });
  if (cutLine) {
    gsap.set(cutLine, { scaleX: 0, opacity: 0, transformOrigin: "center center" });
  }

  const scrubTl = gsap.timeline();

  // 0.00 -> 0.11: Opposite halves of "PROJECTS" merge flush together with scroll
  if (sliceTop) {
    scrubTl.fromTo(
      sliceTop,
      { x: () => -getSliceOffset(), y: 0, opacity: 1 },
      { x: 0, duration: 0.11, ease: "power2.out" },
      0
    );
  }
  if (sliceBottom) {
    scrubTl.fromTo(
      sliceBottom,
      { x: () => getSliceOffset(), y: 0, opacity: 1 },
      { x: 0, duration: 0.11, ease: "power2.out" },
      0
    );
  }

  // 0.105 -> 0.17: Purple razor cut line draws horizontally past both word edges
  if (cutLine) {
    scrubTl.set(cutLine, { opacity: 1 }, 0.105);
    scrubTl.to(
      cutLine,
      { scaleX: 1, duration: 0.065, ease: "power2.inOut" },
      0.105
    );
  }

  // 0.17 -> 0.265: Top & bottom halves slice vertically apart out of view
  if (sliceTop) {
    scrubTl.to(
      sliceTop,
      {
        y: () => -getSplitDistance(),
        opacity: 0,
        duration: 0.095,
        ease: "power2.inOut",
      },
      0.17
    );
  }
  if (sliceBottom) {
    scrubTl.to(
      sliceBottom,
      {
        y: () => getSplitDistance(),
        opacity: 0,
        duration: 0.095,
        ease: "power2.inOut",
      },
      0.17
    );
  }

  // 0.23 -> 0.275: Razor cut line retracts cleanly and hides intro overlay
  if (cutLine) {
    scrubTl.to(
      cutLine,
      { scaleX: 0, opacity: 0, duration: 0.045, ease: "power2.in" },
      0.23
    );
  }
  if (intro) {
    scrubTl.set(intro, { autoAlpha: 0 }, 0.275);
  }

  // Pad the scrubbed timeline to exactly 1.0 so INTRO_END = 0.28 maps 1:1 to ScrollTrigger progress
  scrubTl.to({}, { duration: 1 - 0.275 }, 0.275);

  // -------------------------------------------------------------------------
  // SNAP CONTROLLER FOR PROJECTS 01 -> 02 -> 03 (Active once progress >= 0.28)
  // -------------------------------------------------------------------------
  let currentSlideIdx = -1;
  let stageTl: gsap.core.Timeline | null = null;
  let scrollTween: gsap.core.Tween | null = null;
  let snapTimer: number | null = null;
  let cooldownTimer: number | null = null;
  let isSnapping = false;

  const clearSnapTimer = () => {
    if (snapTimer !== null) {
      window.clearTimeout(snapTimer);
      snapTimer = null;
    }
  };

  const clearCooldownTimer = () => {
    if (cooldownTimer !== null) {
      window.clearTimeout(cooldownTimer);
      cooldownTimer = null;
    }
  };

  const hideAllSlides = () => {
    if (currentSlideIdx === -1) return;
    stageTl?.kill();
    stageTl = null;
    currentSlideIdx = -1;
    slides.forEach(resetSlideHidden);
  };

  const transitionToSlide = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(count - 1, nextIdx));
    if (clamped === currentSlideIdx) return;

    const prevIdx = currentSlideIdx;
    currentSlideIdx = clamped;

    stageTl?.kill();
    const seq = gsap.timeline();
    stageTl = seq;

    slides.forEach((slide, idx) => {
      if (idx !== clamped && idx !== prevIdx) {
        resetSlideHidden(slide);
      }
    });

    if (prevIdx >= 0 && prevIdx !== clamped) {
      const dir: 1 | -1 = clamped > prevIdx ? 1 : -1;
      seq.add(buildSlideExitTl(slides[prevIdx], dir), 0);
      seq.add(buildSlideRevealTl(slides[clamped]), 0.18);
    } else {
      seq.add(buildSlideRevealTl(slides[clamped]), 0);
    }
  };

  const st = ScrollTrigger.create({
    id: "projects-editorial-timeline",
    trigger: section,
    pin: section,
    start: "top top",
    end: () => `+=${Math.round(window.innerHeight * 3.0)}`,
    scrub: 0.45,
    animation: scrubTl,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onEnterBack: () => {
      transitionToSlide(count - 1);
    },
    onLeaveBack: () => {
      clearSnapTimer();
      clearCooldownTimer();
      scrollTween?.kill();
      scrollTween = null;
      isSnapping = false;
      hideAllSlides();
    },
    onUpdate: (self) => {
      if (!self.isActive || isSnapping) return;

      const p = self.progress;

      // Zone A (0.00 -> 0.28): Scroll-scrubbed "PROJECTS" merge -> cut -> split
      if (p < INTRO_END) {
        clearSnapTimer();
        hideAllSlides();
        return;
      }

      // Zone B (0.28 -> 1.00): Snap-driven Projects 01 / 02 / 03
      const idx = getSnapIndexFromProgress(p);
      if (idx !== currentSlideIdx) {
        transitionToSlide(idx);
      }

      // Settle touch swipes & scrollbar drags cleanly onto the active project's anchor
      clearSnapTimer();
      snapTimer = window.setTimeout(() => {
        if (!st.isActive || isSnapping) return;
        const currP = st.progress;
        if (currP < INTRO_END || currP >= 0.985) return;
        const targetIdx = getSnapIndexFromProgress(currP);
        const targetP = SNAP_PROGRESS[targetIdx];
        if (Math.abs(currP - targetP) > 0.025) {
          snapToIndex(targetIdx, false);
        }
      }, 140);
    },
  });

  const snapToIndex = (targetIdx: number, lockWheelCooldown = true) => {
    const clamped = Math.max(0, Math.min(count - 1, targetIdx));
    const targetProgress = SNAP_PROGRESS[clamped];
    const targetY = Math.round(st.start + (st.end - st.start) * targetProgress);

    clearSnapTimer();
    clearCooldownTimer();
    scrollTween?.kill();
    isSnapping = true;

    transitionToSlide(clamped);

    const proxy = { y: window.scrollY };
    scrollTween = gsap.to(proxy, {
      y: targetY,
      duration: 0.44,
      ease: "power3.inOut",
      onUpdate: () => {
        window.scrollTo({ top: proxy.y, behavior: "instant" });
      },
      onComplete: () => {
        scrollTween = null;
        if (lockWheelCooldown) {
          cooldownTimer = window.setTimeout(() => {
            isSnapping = false;
            cooldownTimer = null;
          }, 220);
        } else {
          isSnapping = false;
        }
      },
    });
  };

  // Normalize wheel delta across pixel/line/page modes and prevent fast flicks from skipping Project 01
  const handleWheel = (event: WheelEvent) => {
    if (event.ctrlKey || event.metaKey) return;

    const deltaPx =
      event.deltaMode === 1
        ? event.deltaY * 16
        : event.deltaMode === 2
          ? event.deltaY * window.innerHeight
          : event.deltaY;

    if (Math.abs(deltaPx) < 12) return;

    // Catch monster downward flicks from just above #projects that would jump past the curtain
    if (!st.isActive) {
      const introEndY = st.start + (st.end - st.start) * INTRO_END;
      if (
        deltaPx > 0 &&
        window.scrollY < st.start &&
        window.scrollY + deltaPx >= introEndY
      ) {
        event.preventDefault();
        snapToIndex(0, true);
      }
      return;
    }

    if (isSnapping) {
      event.preventDefault();
      return;
    }

    // In the scrubbed "PROJECTS" intro zone (0.00 -> 0.28): let normal scroll drive
    // merge/split, EXCEPT if a fast downward flick would jump past the curtain —
    // catch it and land cleanly on Project 01 instead of skipping ahead.
    if (st.progress < INTRO_END) {
      const totalDist = st.end - st.start;
      const projectedP =
        totalDist > 0 ? st.progress + deltaPx / totalDist : st.progress;
      if (deltaPx > 0 && projectedP >= INTRO_END) {
        event.preventDefault();
        snapToIndex(0, true);
      }
      return;
    }

    const activeIdx =
      currentSlideIdx >= 0
        ? currentSlideIdx
        : getSnapIndexFromProgress(st.progress);

    if (deltaPx > 0) {
      if (activeIdx < count - 1) {
        event.preventDefault();
        snapToIndex(activeIdx + 1, true);
      }
      // At Project 03: allow natural scroll right into #contact
    } else if (deltaPx < 0) {
      if (activeIdx > 0) {
        event.preventDefault();
        snapToIndex(activeIdx - 1, true);
      }
      // At Project 01: allow natural scroll back into the scrubbed "PROJECTS" merge/split
    }
  };

  window.addEventListener("wheel", handleWheel, { passive: false });

  // Sync immediately if the page loads/refreshes already inside the snap zone
  if (st.isActive && st.progress >= INTRO_END) {
    transitionToSlide(getSnapIndexFromProgress(st.progress));
  }

  return {
    timeline: scrubTl,
    cleanup: () => {
      window.removeEventListener("wheel", handleWheel);
      clearSnapTimer();
      clearCooldownTimer();
      scrollTween?.kill();
      stageTl?.kill();
      st.kill();
    },
  };
}

/**
 * Fallback for prefers-reduced-motion: displays Project 01 cleanly with no pinning or motion.
 */
export function applyProjectsReducedMotion(scopeEl: HTMLElement): void {
  const intro = scopeEl.querySelector<HTMLElement>("[data-projects-intro]");
  const slides = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-project-slide]")
  );

  if (intro) {
    gsap.set(intro, { autoAlpha: 0 });
  }

  slides.forEach((slide, idx) => {
    const isFirst = idx === 0;
    gsap.set(slide, {
      autoAlpha: isFirst ? 1 : 0,
      pointerEvents: isFirst ? "auto" : "none",
    });
    gsap.set(
      slide.querySelectorAll(
        "[data-slide-meta], [data-slide-title], [data-slide-title-line], [data-slide-title-word], [data-highlight-letter], [data-slide-index], [data-slide-tagline], [data-slide-row]"
      ),
      { opacity: isFirst ? 1 : 0, x: 0, y: 0, scale: 1 }
    );
    gsap.set(slide.querySelectorAll("[data-highlight-box]"), {
      scaleX: isFirst ? 1 : 0,
    });
    gsap.set(slide.querySelectorAll("[data-slide-ticker]"), {
      scaleX: isFirst ? 1 : 0,
      opacity: isFirst ? 1 : 0,
    });
    gsap.set(slide.querySelectorAll("[data-slide-row-bar]"), {
      scaleY: isFirst ? 1 : 0,
    });
  });
}
