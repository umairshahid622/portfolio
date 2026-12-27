import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SectionTimelineResult } from "../components/SectionTimeline";

gsap.registerPlugin(ScrollTrigger);

/**
 * Standalone pinned GSAP timeline for the kinetic editorial Projects section.
 *
 * Storyboard choreography:
 * - Act 0: Sliced "PROJECTS" top/bottom halves slide inward from opposite sides,
 *          lock flush, a sharp purple horizontal cut line draws across, splits the
 *          word vertically apart out of view, then retracts cleanly.
 * - Act 1–3: Each project (01 Perfumora, 02 Personal AI Educator, 03 Smart Diet App)
 *            enters sequentially with top meta bar, headline reveal, oversized accent
 *            index gliding to the right edge, uppercase tagline, full-bleed dark
 *            marquee ticker shooting across from the left, and numbered highlight
 *            rows wiping in below.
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

  // Initial states: sliced "PROJECTS" offset horizontally, razor line hidden
  const getSliceOffset = () => Math.min(260, Math.round(window.innerWidth * 0.22));
  const getSplitDistance = () =>
    Math.round(Math.max(window.innerHeight * 0.56, 360));

  if (intro) {
    gsap.set(intro, { autoAlpha: 1 });
  }
  if (sliceTop) {
    gsap.set(sliceTop, { x: -getSliceOffset(), y: 0, opacity: 1 });
  }
  if (sliceBottom) {
    gsap.set(sliceBottom, { x: getSliceOffset(), y: 0, opacity: 1 });
  }
  if (cutLine) {
    gsap.set(cutLine, { scaleX: 0, opacity: 0, transformOrigin: "center center" });
  }

  // Hide all project slides initially until Act 0 clears the stage
  slides.forEach((slide) => {
    const meta = slide.querySelector("[data-slide-meta]");
    const title = slide.querySelector("[data-slide-title]");
    const indexEl = slide.querySelector("[data-slide-index]");
    const tagline = slide.querySelector("[data-slide-tagline]");
    const ticker = slide.querySelector("[data-slide-ticker]");
    const rows = slide.querySelectorAll("[data-slide-row]");
    const rowBars = slide.querySelectorAll("[data-slide-row-bar]");

    gsap.set(slide, { autoAlpha: 0, pointerEvents: "none" });
    if (meta) gsap.set(meta, { opacity: 0, y: -12 });
    if (title) gsap.set(title, { opacity: 0, y: 44 });
    if (indexEl) gsap.set(indexEl, { opacity: 0, x: -72, scale: 0.92 });
    if (tagline) gsap.set(tagline, { opacity: 0, y: 14 });
    if (ticker) {
      gsap.set(ticker, { scaleX: 0, opacity: 1, transformOrigin: "left center" });
    }
    if (rows.length > 0) gsap.set(rows, { opacity: 0, y: 20 });
    if (rowBars.length > 0) {
      gsap.set(rowBars, { scaleY: 0, transformOrigin: "top center" });
    }
  });

  const tl = gsap.timeline({
    scrollTrigger: {
      id: "projects-editorial-timeline",
      trigger: section,
      pin: section,
      start: "top top",
      end: () => `+=${Math.round(window.innerHeight * 3.85)}`,
      scrub: 0.65,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  let t = 0;

  // -------------------------------------------------------------------------
  // ACT 0: Sliced "PROJECTS" Curtain Split (Frames 1 -> 6)
  // -------------------------------------------------------------------------
  // Frames 1 -> 2 -> 3: Opposite halves glide inward and snap flush together
  if (sliceTop) {
    tl.fromTo(
      sliceTop,
      { x: () => -getSliceOffset(), y: 0, opacity: 1 },
      { x: 0, duration: 0.52, ease: "power3.out" },
      t
    );
  }
  if (sliceBottom) {
    tl.fromTo(
      sliceBottom,
      { x: () => getSliceOffset(), y: 0, opacity: 1 },
      { x: 0, duration: 0.52, ease: "power3.out" },
      t
    );
  }
  t += 0.5;

  // Frames 3 -> 4: Sharp purple horizontal cut line draws out past both edges
  if (cutLine) {
    tl.set(cutLine, { opacity: 1 }, t);
    tl.to(
      cutLine,
      {
        scaleX: 1,
        duration: 0.34,
        ease: "power2.inOut",
      },
      t
    );
  }
  t += 0.38;

  // Frames 5 -> 6: Halves slice vertically apart & clear the stage
  if (sliceTop) {
    tl.to(
      sliceTop,
      {
        y: () => -getSplitDistance(),
        opacity: 0,
        duration: 0.52,
        ease: "power3.inOut",
      },
      t
    );
  }
  if (sliceBottom) {
    tl.to(
      sliceBottom,
      {
        y: () => getSplitDistance(),
        opacity: 0,
        duration: 0.52,
        ease: "power3.inOut",
      },
      t
    );
  }
  t += 0.36;

  // Retract razor line cleanly
  if (cutLine) {
    tl.to(
      cutLine,
      {
        scaleX: 0,
        opacity: 0,
        duration: 0.28,
        ease: "power2.in",
      },
      t
    );
  }
  if (intro) {
    tl.set(intro, { autoAlpha: 0 }, t + 0.3);
  }
  t += 0.14;

  // -------------------------------------------------------------------------
  // ACTS 1–3: Sequential Project Reveals (Frames 7 -> 10)
  // -------------------------------------------------------------------------
  const holdDuration = 0.72;

  slides.forEach((slide, idx) => {
    const meta = slide.querySelector("[data-slide-meta]");
    const title = slide.querySelector("[data-slide-title]");
    const indexEl = slide.querySelector("[data-slide-index]");
    const tagline = slide.querySelector("[data-slide-tagline]");
    const ticker = slide.querySelector("[data-slide-ticker]");
    const rows = slide.querySelectorAll("[data-slide-row]");
    const rowBars = slide.querySelectorAll("[data-slide-row-bar]");

    // Make active slide visible & clickable
    tl.set(slide, { autoAlpha: 1, pointerEvents: "auto" }, t);

    // Top meta bar + giant headline sweep in
    if (meta) {
      tl.to(meta, { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" }, t);
    }
    if (title) {
      tl.to(
        title,
        { opacity: 1, y: 0, duration: 0.42, ease: "expo.out" },
        t + 0.04
      );
    }

    // Accent index number (01 / 02 / 03) enters near title, then glides cleanly right
    if (indexEl) {
      tl.to(
        indexEl,
        {
          opacity: 1,
          scale: 1,
          duration: 0.26,
          ease: "power2.out",
        },
        t + 0.06
      );
      tl.to(
        indexEl,
        {
          x: 0,
          duration: 0.48,
          ease: "power3.out",
        },
        t + 0.1
      );
    }

    // Uppercase accent tagline arrives underneath title
    if (tagline) {
      tl.to(
        tagline,
        { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
        t + 0.24
      );
    }

    // Full-bleed dark marquee ticker shoots across from left -> right
    if (ticker) {
      tl.set(ticker, { transformOrigin: "left center" }, t + 0.3);
      tl.to(
        ticker,
        {
          scaleX: 1,
          duration: 0.44,
          ease: "power3.inOut",
        },
        t + 0.32
      );
    }

    // Editorial numbered rows reveal sequentially with vertical accent bars
    if (rows.length > 0) {
      tl.to(
        rows,
        {
          opacity: 1,
          y: 0,
          duration: 0.34,
          stagger: 0.1,
          ease: "power2.out",
        },
        t + 0.48
      );
    }
    if (rowBars.length > 0) {
      tl.to(
        rowBars,
        {
          scaleY: 1,
          duration: 0.3,
          stagger: 0.1,
          ease: "power3.out",
        },
        t + 0.52
      );
    }

    // Reading hold on fully revealed project
    t += 0.88 + holdDuration;

    // Exit transition before the next project (skip exit on final project so it holds cleanly)
    if (idx < slides.length - 1) {
      tl.set(slide, { pointerEvents: "none" }, t);

      if (rows.length > 0) {
        tl.to(
          rows,
          {
            opacity: 0,
            y: -16,
            duration: 0.24,
            stagger: 0.04,
            ease: "power2.in",
          },
          t
        );
      }
      if (ticker) {
        tl.set(ticker, { transformOrigin: "right center" }, t + 0.03);
        tl.to(
          ticker,
          {
            scaleX: 0,
            duration: 0.3,
            ease: "power3.in",
          },
          t + 0.04
        );
      }
      if (tagline) {
        tl.to(
          tagline,
          { opacity: 0, y: -12, duration: 0.22, ease: "power2.in" },
          t + 0.06
        );
      }
      if (title) {
        tl.to(
          title,
          { opacity: 0, y: -32, duration: 0.28, ease: "power2.in" },
          t + 0.06
        );
      }
      if (indexEl) {
        tl.to(
          indexEl,
          { opacity: 0, y: -24, duration: 0.24, ease: "power2.in" },
          t + 0.06
        );
      }
      if (meta) {
        tl.to(
          meta,
          { opacity: 0, y: -10, duration: 0.2, ease: "power2.in" },
          t + 0.08
        );
      }

      tl.set(slide, { autoAlpha: 0 }, t + 0.36);
      t += 0.38;
    } else {
      // Explicit trailing hold so the final project stays 100% revealed before unpinning
      tl.to({}, { duration: holdDuration }, t - holdDuration);
    }
  });

  return {
    timeline: tl,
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
        "[data-slide-meta], [data-slide-title], [data-slide-index], [data-slide-tagline], [data-slide-row]"
      ),
      { opacity: isFirst ? 1 : 0, x: 0, y: 0, scale: 1 }
    );
    gsap.set(slide.querySelectorAll("[data-slide-ticker]"), {
      scaleX: isFirst ? 1 : 0,
      opacity: isFirst ? 1 : 0,
    });
    gsap.set(slide.querySelectorAll("[data-slide-row-bar]"), {
      scaleY: isFirst ? 1 : 0,
    });
  });
}
