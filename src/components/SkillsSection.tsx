import type { CSSProperties } from "react";
import { ACCENT_VAR, type AccentColor } from "./LetterRevealHeading";

interface SkillDeckSlot {
  id: string;
  accent: AccentColor;
  stackRotate: number;
  stackOffsetX: number;
  stackOffsetY: number;
}

// 5 empty collector-card slots matching our 5-color Resume palette
const SKILL_DECK_SLOTS: readonly SkillDeckSlot[] = [
  {
    id: "slot-1",
    accent: "green",
    stackRotate: -2.8,
    stackOffsetX: -8,
    stackOffsetY: 3,
  },
  {
    id: "slot-2",
    accent: "blue",
    stackRotate: 2.1,
    stackOffsetX: 6,
    stackOffsetY: -2,
  },
  {
    id: "slot-3",
    accent: "purple",
    stackRotate: -1.6,
    stackOffsetX: -5,
    stackOffsetY: 1,
  },
  {
    id: "slot-4",
    accent: "orange",
    stackRotate: 1.9,
    stackOffsetX: 5,
    stackOffsetY: -1,
  },
  {
    id: "slot-5",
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
            <article
              key={slot.id}
              data-skills-deck-card
              data-card-index={idx}
              data-stack-rotate={slot.stackRotate}
              data-stack-x={slot.stackOffsetX}
              data-stack-y={slot.stackOffsetY}
              aria-label={`Skill card ${idx + 1}`}
              style={
                {
                  "--card-accent": ACCENT_VAR[slot.accent],
                  zIndex: idx + 1,
                } as CSSProperties
              }
              className="skills-deck-card absolute inset-0 rounded-[22px] border p-3.5 flex flex-col justify-between select-none will-change-transform"
            >
              {/* Top Pastel-Tinted Visual Preview Slot (empty for now) */}
              <div className="skills-deck-stage w-full flex-[1.55] rounded-[14px]" />

              {/* Bottom White Footer Structure (empty text area + signature 3-dot swatch) */}
              <div className="flex-1 pt-4 px-1.5 pb-1 flex flex-col justify-end">
                <div
                  aria-hidden="true"
                  className="flex items-center -space-x-1"
                >
                  <span className="skills-deck-swatch-1 inline-block w-3.5 h-3.5 rounded-full ring-2 ring-card" />
                  <span className="skills-deck-swatch-2 inline-block w-3.5 h-3.5 rounded-full ring-2 ring-card" />
                  <span className="skills-deck-swatch-3 inline-block w-3.5 h-3.5 rounded-full ring-2 ring-card" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
