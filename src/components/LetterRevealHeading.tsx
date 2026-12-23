import {
  forwardRef,
  useImperativeHandle,
  useRef,
  type CSSProperties,
} from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export type AccentColor = "orange" | "purple" | "green" | "blue" | "pink";

export const ACCENT_VAR: Record<AccentColor, string> = {
  orange: "var(--color-orange)",
  purple: "var(--color-purple)",
  green: "var(--color-green)",
  blue: "var(--color-blue)",
  pink: "var(--color-pink)",
};

export interface LetterRevealHeadingHandle {
  createTimeline: () => gsap.core.Timeline;
  getElement: () => HTMLHeadingElement | null;
}

export interface LetterRevealHeadingProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  accentColor?: AccentColor;
  showSelectEffect?: boolean;
  autoPlay?: boolean;
  className?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
}

const LetterRevealHeading = forwardRef<
  LetterRevealHeadingHandle,
  LetterRevealHeadingProps
>(function LetterRevealHeading(
  {
    text,
    as: Tag = "h1",
    accentColor = "pink",
    showSelectEffect = true,
    autoPlay = true,
    className = "",
    delay = 0.15,
    stagger = 0.055,
    duration = 0.85,
  },
  ref
) {
  const containerRef = useRef<HTMLHeadingElement>(null);
  const chars = Array.from(text);

  const buildRevealTimeline = (withDelay = true) => {
    const el = containerRef.current;
    const tl = gsap.timeline({ delay: withDelay ? delay : 0 });
    if (!el) return tl;

    const letterChars = el.querySelectorAll(".letter-char");
    const selectionFill = el.querySelector(".selection-fill");
    const selectionCaret = el.querySelector(".selection-caret");

    // 1. Letter-by-letter masked reveal
    tl.from(letterChars, {
      yPercent: 115,
      opacity: 0,
      rotateZ: 3,
      duration,
      stagger,
      ease: "expo.out",
      clearProps: "transform",
    });

    // 2. Editor-style selection sweep (left -> right), brief hold, then un-reveal from the left side
    if (showSelectEffect && selectionFill && selectionCaret) {
      tl.fromTo(
        selectionCaret,
        { scaleY: 0, opacity: 0, left: "0%" },
        {
          scaleY: 1,
          opacity: 1,
          duration: 0.16,
          ease: "power2.out",
        },
        "+=0.06"
      );

      tl.fromTo(
        selectionFill,
        { scaleX: 0, opacity: 1, transformOrigin: "left center" },
        {
          scaleX: 1,
          duration: 0.72,
          ease: "power3.inOut",
        },
        "<+=0.04"
      );

      tl.to(
        selectionCaret,
        {
          left: "100%",
          duration: 0.72,
          ease: "power3.inOut",
        },
        "<"
      );

      // Hold full selection briefly, then wipe away from the left side
      tl.set(selectionFill, { transformOrigin: "right center" }, "+=0.32");

      tl.to(selectionFill, {
        scaleX: 0,
        duration: 0.62,
        ease: "power3.inOut",
      });

      tl.to(
        selectionCaret,
        {
          scaleY: 0,
          opacity: 0,
          duration: 0.16,
          ease: "power2.in",
        },
        "-=0.1"
      );
    }

    return tl;
  };

  useImperativeHandle(ref, () => ({
    createTimeline: () => buildRevealTimeline(true),
    getElement: () => containerRef.current,
  }));

  useGSAP(
    () => {
      if (!autoPlay) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        buildRevealTimeline(true);
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        if (showSelectEffect) {
          gsap.set(".selection-fill", { scaleX: 0, opacity: 0 });
          gsap.set(".selection-caret", { scaleY: 0, opacity: 0 });
        }
      });

      return () => mm.revert();
    },
    {
      scope: containerRef,
      dependencies: [
        autoPlay,
        text,
        accentColor,
        showSelectEffect,
        delay,
        stagger,
        duration,
      ],
      revertOnUpdate: true,
    }
  );

  const accentStyle = {
    "--reveal-accent": ACCENT_VAR[accentColor],
  } as CSSProperties;

  return (
    <Tag
      ref={containerRef}
      aria-label={text}
      style={accentStyle}
      className={`relative inline-flex items-baseline px-[0.08em] pt-[0.14em] pb-0 ${className}`}
    >
      {/* Translucent Selection Highlight Fill */}
      {showSelectEffect && (
        <span
          aria-hidden="true"
          className="selection-fill absolute inset-x-0 top-0 bottom-[0.18em] rounded-[4px] origin-left opacity-0 pointer-events-none z-0"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--reveal-accent) 18%, transparent)",
          }}
        />
      )}

      {/* Split Letters (word & trailing dot separated so ScrambleText preserves the accent dot) */}
      <span
        data-reveal-text="true"
        aria-hidden="true"
        className="relative z-10 inline-flex items-baseline"
        style={{ fontKerning: "none" }}
      >
        <span
          data-reveal-word="true"
          className="inline-flex items-baseline whitespace-nowrap"
        >
          {(chars[chars.length - 1] === "." ? chars.slice(0, -1) : chars).map(
            (char, index) => (
              <span
                key={`${char}-${index}`}
                className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]"
              >
                <span className="letter-char inline-block will-change-transform">
                  {char === " " ? "\u00A0" : char}
                </span>
              </span>
            )
          )}
        </span>
        {chars[chars.length - 1] === "." && (
          <span
            data-reveal-dot="true"
            className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]"
          >
            <span
              className="letter-char inline-block will-change-transform"
              style={{ color: "var(--reveal-accent)" }}
            >
              .
            </span>
          </span>
        )}
      </span>

      {/* Sweeping Vertical Selection Caret Bar */}
      {showSelectEffect && (
        <span
          aria-hidden="true"
          className="selection-caret absolute -top-[0.06em] bottom-[0.12em] left-0 w-[0.04em] min-w-[4px] rounded-full opacity-0 pointer-events-none z-20 will-change-[left,transform]"
          style={{
            backgroundColor: "var(--reveal-accent)",
          }}
        />
      )}
    </Tag>
  );
});

export default LetterRevealHeading;
