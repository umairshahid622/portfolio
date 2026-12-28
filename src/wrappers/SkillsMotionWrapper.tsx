import { useCallback, useRef, type ReactNode } from "react";
import gsap from "gsap";
import SectionTimeline from "../components/SectionTimeline";
import {
  applySkillsDeckReducedMotion,
  createSkillsDeckTimeline,
} from "../timelines/skillsDeckTimeline";

export interface SkillCardGeometry {
  left: number;
  top: number;
  width: number;
  height: number;
  rotation: number;
}

export interface SkillsOverlayMotionApi {
  measureCardGeometry: (
    hoverEl: HTMLElement | null,
    deckEl: HTMLElement | null,
    fanEl: HTMLElement | null
  ) => SkillCardGeometry | null;
  playExpand: (params: {
    cardEl: HTMLElement;
    backdropEl: HTMLElement | null;
    origin: SkillCardGeometry;
    target: SkillCardGeometry;
  }) => () => void;
  playCollapse: (params: {
    cardEl: HTMLElement | null;
    backdropEl: HTMLElement | null;
    sourceCard: HTMLElement | null;
    target: SkillCardGeometry;
    onComplete: () => void;
  }) => void;
  syncOverlayRect: (cardEl: HTMLElement | null, target: SkillCardGeometry) => void;
}

export interface SkillsMotionWrapperProps {
  children: (motion: SkillsOverlayMotionApi) => ReactNode;
}

const EXPAND_DURATION = 0.52;
const COLLAPSE_DURATION = 0.34;

/**
 * Isolated motion wrapper for SkillsSection:
 * - Mounts the Skills deck scroll timeline (createSkillsDeckTimeline).
 * - Encapsulates all GSAP FLIP expand/collapse/measure/resize logic for the
 *   expanded skill card portal so SkillsSection.tsx stays 100% GSAP-free.
 */
export default function SkillsMotionWrapper({
  children,
}: SkillsMotionWrapperProps) {
  const activeTweenRef = useRef<gsap.core.Timeline | null>(null);

  const measureCardGeometry = useCallback(
    (
      hoverEl: HTMLElement | null,
      deckEl: HTMLElement | null,
      fanEl: HTMLElement | null
    ): SkillCardGeometry | null => {
      if (!hoverEl) return null;

      const rect = hoverEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const scale = Number(gsap.getProperty(hoverEl, "scale")) || 1;
      const width = hoverEl.offsetWidth * scale;
      const height = hoverEl.offsetHeight * scale;
      const rotation =
        (fanEl ? Number(gsap.getProperty(fanEl, "rotation")) || 0 : 0) +
        (deckEl ? Number(gsap.getProperty(deckEl, "rotation")) || 0 : 0);

      return {
        left: cx - width / 2,
        top: cy - height / 2,
        width,
        height,
        rotation,
      };
    },
    []
  );

  const playExpand = useCallback(
    ({
      cardEl,
      backdropEl,
      origin,
      target,
    }: {
      cardEl: HTMLElement;
      backdropEl: HTMLElement | null;
      origin: SkillCardGeometry;
      target: SkillCardGeometry;
    }) => {
      const skillChips = cardEl.querySelectorAll("[data-expanded-skill-chip]");
      const countBadge = cardEl.querySelector("[data-expanded-skill-count]");
      const closeBtn = cardEl.querySelector("[data-expanded-close-btn]");
      const visualStage = cardEl.querySelector("[data-expanded-visual]");
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      activeTweenRef.current?.kill();

      if (reducedMotion) {
        if (backdropEl) gsap.set(backdropEl, { opacity: 1 });
        gsap.set(cardEl, {
          left: target.left,
          top: target.top,
          width: target.width,
          height: target.height,
          rotation: 0,
          borderRadius: 26,
          transformOrigin: "center center",
        });
        gsap.set(skillChips, { opacity: 1, y: 0, scale: 1 });
        if (countBadge) gsap.set(countBadge, { opacity: 1, y: 0, scale: 1 });
        if (closeBtn) gsap.set(closeBtn, { opacity: 1, scale: 1 });
        if (visualStage) gsap.set(visualStage, { scale: 1 });
        return () => {};
      }

      if (backdropEl) gsap.set(backdropEl, { opacity: 0 });
      gsap.set(cardEl, {
        left: origin.left,
        top: origin.top,
        width: origin.width,
        height: origin.height,
        rotation: origin.rotation,
        borderRadius: 22,
        transformOrigin: "center center",
      });
      gsap.set(skillChips, { opacity: 0, y: 16, scale: 0.86 });
      if (countBadge) gsap.set(countBadge, { opacity: 0, y: 8, scale: 0.86 });
      if (closeBtn) gsap.set(closeBtn, { opacity: 0, scale: 0.7 });
      if (visualStage) gsap.set(visualStage, { scale: 0.92 });

      const tl = gsap.timeline();
      activeTweenRef.current = tl;

      if (backdropEl) {
        tl.to(
          backdropEl,
          { opacity: 1, duration: 0.34, ease: "power2.out" },
          0
        );
      }

      // Springy FLIP expansion from the clicked card's exact slot into viewport center
      tl.to(
        cardEl,
        {
          left: target.left,
          top: target.top,
          width: target.width,
          height: target.height,
          borderRadius: 26,
          duration: EXPAND_DURATION,
          ease: "back.out(1.22)",
        },
        0
      );

      // Organic elastic rotational settle as the tilted card straightens upright
      tl.to(
        cardEl,
        { rotation: 0, duration: 0.66, ease: "elastic.out(1, 0.56)" },
        0
      );

      if (visualStage) {
        tl.to(
          visualStage,
          {
            scale: 1,
            duration: 0.54,
            ease: "back.out(1.65)",
            clearProps: "transform",
          },
          0.12
        );
      }

      if (closeBtn) {
        tl.to(
          closeBtn,
          {
            opacity: 1,
            scale: 1,
            duration: 0.34,
            ease: "back.out(1.8)",
            clearProps: "transform",
          },
          0.26
        );
      }

      if (countBadge) {
        tl.to(
          countBadge,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.36,
            ease: "back.out(1.6)",
            clearProps: "transform",
          },
          0.28
        );
      }

      // Staggered spring wave reveal of all skill icons & names
      if (skillChips.length > 0) {
        tl.to(
          skillChips,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.4,
            stagger: 0.022,
            ease: "back.out(1.55)",
            clearProps: "transform",
          },
          0.3
        );
      }

      return () => {
        tl.kill();
      };
    },
    []
  );

  const playCollapse = useCallback(
    ({
      cardEl,
      backdropEl,
      sourceCard,
      target,
      onComplete,
    }: {
      cardEl: HTMLElement | null;
      backdropEl: HTMLElement | null;
      sourceCard: HTMLElement | null;
      target: SkillCardGeometry;
      onComplete: () => void;
    }) => {
      activeTweenRef.current?.kill();

      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (!cardEl || reducedMotion) {
        onComplete();
        return;
      }

      const skillChips = cardEl.querySelectorAll("[data-expanded-skill-chip]");
      const countBadge = cardEl.querySelector("[data-expanded-skill-count]");
      const closeBtn = cardEl.querySelector("[data-expanded-close-btn]");
      const overlayContent = Array.from(cardEl.children);

      // Drop the hovered accent ring so the collapsing card matches the resting deck card
      delete cardEl.dataset.hovered;

      // Reveal the real deck card underneath (transparent) so we can crossfade into it
      if (sourceCard) {
        sourceCard.style.visibility = "visible";
        gsap.set(sourceCard, { opacity: 0 });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          if (sourceCard) gsap.set(sourceCard, { clearProps: "opacity" });
          onComplete();
        },
      });
      activeTweenRef.current = tl;

      // Fade the expanded layout out early so the shrinking shape never shows squished content
      tl.to(
        overlayContent,
        { opacity: 0, duration: 0.16, ease: "power2.in" },
        0.06
      );

      if (skillChips.length > 0) {
        tl.to(
          skillChips,
          {
            opacity: 0,
            y: 8,
            scale: 0.9,
            duration: 0.14,
            stagger: { amount: 0.06, from: "end" },
            ease: "power2.in",
          },
          0
        );
      }

      if (countBadge) {
        tl.to(
          countBadge,
          { opacity: 0, scale: 0.85, duration: 0.12, ease: "power2.in" },
          0
        );
      }
      if (closeBtn) {
        tl.to(
          closeBtn,
          { opacity: 0, scale: 0.75, duration: 0.12, ease: "power2.in" },
          0
        );
      }

      if (backdropEl) {
        tl.to(
          backdropEl,
          { opacity: 0, duration: COLLAPSE_DURATION, ease: "power2.inOut" },
          0.05
        );
      }

      tl.to(
        cardEl,
        {
          left: target.left,
          top: target.top,
          width: target.width,
          height: target.height,
          rotation: target.rotation,
          borderRadius: 22,
          duration: COLLAPSE_DURATION,
          ease: "power3.inOut",
        },
        0.05
      );

      // Seamless crossfade: overlay shell dissolves into the real deck card as it lands
      const crossfadeAt = 0.05 + COLLAPSE_DURATION * 0.6;
      const crossfadeDur = COLLAPSE_DURATION * 0.4;
      if (sourceCard) {
        tl.to(
          sourceCard,
          { opacity: 1, duration: crossfadeDur, ease: "power1.out" },
          crossfadeAt
        );
      }
      tl.to(
        cardEl,
        { opacity: 0, duration: crossfadeDur, ease: "power1.in" },
        crossfadeAt
      );
    },
    []
  );

  const syncOverlayRect = useCallback(
    (cardEl: HTMLElement | null, target: SkillCardGeometry) => {
      if (!cardEl) return;
      gsap.set(cardEl, {
        left: target.left,
        top: target.top,
        width: target.width,
        height: target.height,
      });
    },
    []
  );

  return (
    <SectionTimeline
      timeline={createSkillsDeckTimeline}
      onReducedMotion={applySkillsDeckReducedMotion}
    >
      {children({
        measureCardGeometry,
        playExpand,
        playCollapse,
        syncOverlayRect,
      })}
    </SectionTimeline>
  );
}
