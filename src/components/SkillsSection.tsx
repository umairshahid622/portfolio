import type { CSSProperties } from "react";
import { ACCENT_VAR, type AccentColor } from "./LetterRevealHeading";
import { SkillCardVisual, type SkillVisualId } from "./SkillCardVisuals";

interface SkillDeckSlot {
  id: SkillVisualId;
  eyebrow: string;
  title: string;
  meta: string;
  accent: AccentColor;
  stackRotate: number;
  stackOffsetX: number;
  stackOffsetY: number;
}

// 5 collector-card slots matching our 5-color Resume palette and skill categories
const SKILL_DECK_SLOTS: readonly SkillDeckSlot[] = [
  {
    id: "core-tech-stack",
    eyebrow: "01 · PRIMARY",
    title: "Core Tech Stack",
    meta: "9 technologies",
    accent: "green",
    stackRotate: -2.8,
    stackOffsetX: -8,
    stackOffsetY: 3,
  },
  {
    id: "frontend-web",
    eyebrow: "02 · INTERFACE",
    title: "Frontend & Web",
    meta: "15 technologies",
    accent: "blue",
    stackRotate: 2.1,
    stackOffsetX: 6,
    stackOffsetY: -2,
  },
  {
    id: "mobile-state",
    eyebrow: "03 · CROSS-PLATFORM",
    title: "Mobile & State",
    meta: "10 technologies",
    accent: "purple",
    stackRotate: -1.6,
    stackOffsetX: -5,
    stackOffsetY: 1,
  },
  {
    id: "backend-dbs",
    eyebrow: "04 · ARCHITECTURE",
    title: "Backend & DBs",
    meta: "11 technologies",
    accent: "orange",
    stackRotate: 1.9,
    stackOffsetX: 5,
    stackOffsetY: -1,
  },
  {
    id: "quality-cloud",
    eyebrow: "05 · DELIVERY",
    title: "Quality & Cloud",
    meta: "12 technologies",
    accent: "pink",
    stackRotate: -0.6,
    stackOffsetX: 0,
    stackOffsetY: 0,
  },
];

export default function SkillsSection() {
  return (
    <section
      id="skills"
      data-skills-deck-section
      aria-labelledby="skills-deck-heading"
      className="relative h-screen w-full bg-transparent text-foreground overflow-hidden"
    >
      {/* Vertical Motion Blur SVG Filter for cards dealing up onto the stack */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          {SKILL_DECK_SLOTS.map((slot, idx) => (
            <filter
              key={slot.id}
              id={`skills-deck-blur-${idx}`}
              x="-15%"
              y="-25%"
              width="130%"
              height="150%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur
                data-skills-deck-blur-node={idx}
                in="SourceGraphic"
                stdDeviation="0 0"
              />
            </filter>
          ))}
        </defs>
      </svg>

      {/* Top-Left Section Heading */}
      <div className="pointer-events-none absolute top-0 inset-x-0 z-30 w-full max-w-7xl mx-auto px-6 sm:px-10 pt-22 sm:pt-24">
        <h2
          id="skills-deck-heading"
          className="pointer-events-auto font-display font-normal text-4xl sm:text-5xl md:text-6xl tracking-[0.02em] leading-none text-foreground"
        >
          <span className="text-green">My</span> Skills
        </h2>
      </div>

      {/* Centered Deck Stage (Cards deal into a stack -> fan out across a gentle arc) */}
      <div
        data-skills-deck-stage
        className="relative h-full w-full max-w-7xl mx-auto px-6 sm:px-10 pt-28 pb-8 flex items-center justify-center"
      >
        <div className="relative flex items-center justify-center w-[212px] sm:w-[240px] md:w-[258px] h-[290px] sm:h-[328px] md:h-[352px]">
          {SKILL_DECK_SLOTS.map((slot, idx) => (
            <div
              key={slot.id}
              data-skills-fan-wrap
              data-card-index={idx}
              style={{ zIndex: idx + 1 }}
              className="absolute inset-0 will-change-transform"
            >
              <div
                data-skills-deck-card
                data-card-index={idx}
                data-stack-rotate={slot.stackRotate}
                data-stack-x={slot.stackOffsetX}
                data-stack-y={slot.stackOffsetY}
                className="w-full h-full will-change-transform"
              >
                <article
                  data-skills-hover-card
                  data-card-index={idx}
                  tabIndex={0}
                  aria-label={slot.title}
                  style={
                    {
                      "--card-accent": ACCENT_VAR[slot.accent],
                    } as CSSProperties
                  }
                  className="skills-deck-card w-full h-full rounded-[22px] border p-3.5 flex flex-col justify-between select-none cursor-pointer outline-none will-change-transform"
                >
                  {/* Top Pastel-Tinted Visual Preview Stage with Bespoke Inline SVG */}
                  <div className="skills-deck-stage w-full flex-[1.55] rounded-[14px] p-2 flex items-center justify-center overflow-hidden">
                    <SkillCardVisual id={slot.id} />
                  </div>

                  {/* Bottom White Footer (eyebrow, category name, swatch dots + count) */}
                  <div className="flex-1 pt-3.5 px-1.5 pb-1 flex flex-col justify-between">
                    <div>
                      <p className="skills-deck-eyebrow font-body text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.11em] leading-none">
                        {slot.eyebrow}
                      </p>
                      <h3 className="font-rubik font-bold text-lg sm:text-[1.22rem] tracking-[-0.025em] leading-snug text-foreground mt-1.5">
                        {slot.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2.5 pt-2">
                      <div
                        aria-hidden="true"
                        className="flex items-center -space-x-1 shrink-0"
                      >
                        <span className="skills-deck-swatch-1 inline-block w-3.5 h-3.5 rounded-full ring-2 ring-card" />
                        <span className="skills-deck-swatch-2 inline-block w-3.5 h-3.5 rounded-full ring-2 ring-card" />
                        <span className="skills-deck-swatch-3 inline-block w-3.5 h-3.5 rounded-full ring-2 ring-card" />
                      </div>
                      <span className="font-body text-[11px] font-semibold text-muted leading-none truncate">
                        {slot.meta}
                      </span>
                    </div>
                  </div>
                </article>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
