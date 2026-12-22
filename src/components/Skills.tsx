import type { CSSProperties } from "react";
import { ACCENT_VAR, type AccentColor } from "./LetterRevealHeading";

export interface SkillCategory {
  id: string;
  label: string;
  accent: AccentColor;
}

export const SKILL_CATEGORIES: readonly SkillCategory[] = [
  {
    id: "core-tech-stack",
    label: "Core Tech Stack",
    accent: "green",
  },
  {
    id: "frontend-web",
    label: "Frontend & Web",
    accent: "blue",
  },
  {
    id: "mobile-state",
    label: "Mobile & State",
    accent: "purple",
  },
  {
    id: "backend-dbs",
    label: "Backend & DBs",
    accent: "orange",
  },
  {
    id: "quality-cloud",
    label: "Quality & Cloud",
    accent: "pink",
  },
];

// Row height for each vertical roller item (px) — shared with skillsTimeline.ts via data-row-height
export const SKILL_ROW_HEIGHT = 76;

export default function Skills() {
  return (
    <section
      id="skills"
      data-skills-section
      aria-labelledby="skills-heading"
      className="relative h-screen w-full bg-transparent text-foreground overflow-hidden"
    >
      <div className="relative h-full w-full max-w-7xl mx-auto px-6 sm:px-10 flex flex-col">
        {/* Top-Left Section Heading */}
        <div className="pt-22 sm:pt-24 shrink-0">
          <h2
            id="skills-heading"
            className="font-display font-normal text-4xl sm:text-5xl md:text-6xl tracking-[0.02em] leading-none text-foreground"
          >
            <span className="text-green">My</span> Skills
          </h2>
        </div>

        {/* Two-Column Stage: Vertical Drum Scroller (Left) + Empty Cards Grid (Right) */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10 pb-10">
          {/* Left Side: Vertical Slot-Machine Category Scroller */}
          <div className="lg:col-span-5 flex items-center justify-center lg:justify-start">
            <div
              data-skills-roller-viewport
              data-row-height={SKILL_ROW_HEIGHT}
              className="relative w-full max-w-[380px] h-[340px] sm:h-[380px] flex items-center justify-center select-none"
            >
              {/* Fixed Center Pill Window (auto-sizes width & tints to active category) */}
              <div
                aria-hidden="true"
                data-skills-pill
                style={
                  { "--pill-accent": ACCENT_VAR[SKILL_CATEGORIES[0].accent] } as CSSProperties
                }
                className="skills-pill pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[64px] w-[280px] rounded-full border z-10 will-change-[width,transform]"
              />

              {/* Masked Vertical Roller Track */}
              <div className="skills-roller-mask relative z-20 w-full h-full overflow-hidden">
                <ul
                  data-skills-roller-track
                  className="absolute left-0 right-0 top-1/2 flex flex-col items-center will-change-transform"
                  style={{ marginTop: -SKILL_ROW_HEIGHT / 2 }}
                >
                  {SKILL_CATEGORIES.map((category) => (
                    <li
                      key={category.id}
                      data-skills-item
                      data-accent={category.accent}
                      style={{ height: SKILL_ROW_HEIGHT }}
                      className="flex items-center justify-center shrink-0"
                    >
                      <span
                        data-skills-item-label
                        className="font-rubik font-bold text-2xl sm:text-[1.75rem] tracking-[-0.025em] leading-none whitespace-nowrap px-7 py-2 text-foreground will-change-transform"
                      >
                        {category.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right Side: Single Empty Card per Skill Category */}
          <div className="lg:col-span-7 relative h-[320px] sm:h-[380px] flex items-center justify-center">
            {SKILL_CATEGORIES.map((category) => (
              <div
                key={category.id}
                data-skills-card-group
                data-accent={category.accent}
                aria-label={`${category.label} card`}
                style={
                  { "--card-accent": ACCENT_VAR[category.accent] } as CSSProperties
                }
                className="absolute inset-0 flex items-center justify-center will-change-transform"
              >
                <div
                  data-skills-empty-card
                  className="skills-empty-card w-full h-full rounded-2xl border will-change-transform"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
