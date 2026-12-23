import type { CSSProperties } from "react";
import { ACCENT_VAR, type AccentColor } from "./LetterRevealHeading";

export interface SkillMetric {
  name: string;
  level: number; // 0 - 100
}

export interface SkillCategory {
  id: string;
  label: string;
  subtitle: string;
  accent: AccentColor;
  skills: readonly SkillMetric[];
}

export const SKILL_CATEGORIES: readonly SkillCategory[] = [
  {
    id: "core-tech-stack",
    label: "Core Tech Stack",
    subtitle: "Primary production stack",
    accent: "green",
    skills: [
      { name: "React.js & Next.js", level: 94 },
      { name: "Flutter & Dart", level: 92 },
      { name: "TypeScript", level: 90 },
      { name: "Node.js & NestJS", level: 86 },
      { name: "PostgreSQL", level: 84 },
      { name: "MongoDB", level: 80 },
    ],
  },
  {
    id: "frontend-web",
    label: "Frontend & Web",
    subtitle: "UI systems, motion & 3D",
    accent: "blue",
    skills: [
      { name: "React.js / Next.js", level: 94 },
      { name: "Tailwind CSS & SCSS", level: 92 },
      { name: "GSAP & Framer Motion", level: 90 },
      { name: "HTML5 / CSS3 / ARIA", level: 90 },
      { name: "Three.js & R3F", level: 82 },
      { name: "Angular & PrimeNG", level: 80 },
    ],
  },
  {
    id: "mobile-state",
    label: "Mobile & State",
    subtitle: "Cross-platform & 60fps",
    accent: "purple",
    skills: [
      { name: "Flutter & Dart", level: 92 },
      { name: "GetX / Bloc / Provider", level: 90 },
      { name: "Dart Isolates", level: 88 },
      { name: "Multi-Flavor & i18n", level: 86 },
      { name: "Embedded WebViews", level: 84 },
      { name: "TensorFlow Lite", level: 78 },
    ],
  },
  {
    id: "backend-dbs",
    label: "Backend & DBs",
    subtitle: "APIs, security & data",
    accent: "orange",
    skills: [
      { name: "RESTful APIs", level: 90 },
      { name: "Node.js & Express", level: 88 },
      { name: "PostgreSQL & Supabase", level: 86 },
      { name: "JWT & Row-Level Sec.", level: 86 },
      { name: "NestJS", level: 84 },
      { name: "Firebase & Firestore", level: 84 },
    ],
  },
  {
    id: "quality-cloud",
    label: "Quality & Cloud",
    subtitle: "Testing, DevOps & perf",
    accent: "pink",
    skills: [
      { name: "Git & GitHub", level: 92 },
      { name: "Unit & Widget Tests", level: 86 },
      { name: "Codacy & Code Reviews", level: 86 },
      { name: "CI/CD & Code Splitting", level: 85 },
      { name: "Jest / RTL / Playwright", level: 84 },
      { name: "Docker & AWS", level: 78 },
    ],
  },
];

// Row height for each vertical roller item (px) — shared with skillsTimeline.ts via data-row-height
export const SKILL_ROW_HEIGHT = 76;

const GRAPH_GRID_TICKS = [25, 50, 75, 100] as const;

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

        {/* Two-Column Stage: Vertical Drum Scroller (Left) + Animated Skill Graph Card (Right) */}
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
                  {
                    "--pill-accent": ACCENT_VAR[SKILL_CATEGORIES[0].accent],
                  } as CSSProperties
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

          {/* Right Side: Single Skill Graph Card per Category */}
          <div className="lg:col-span-7 relative h-[350px] sm:h-[395px] flex items-center justify-center">
            {SKILL_CATEGORIES.map((category) => (
              <div
                key={category.id}
                data-skills-card-group
                data-accent={category.accent}
                aria-label={`${category.label} proficiency graph`}
                style={
                  { "--card-accent": ACCENT_VAR[category.accent] } as CSSProperties
                }
                className="absolute inset-0 flex items-center justify-center will-change-transform"
              >
                <div
                  data-skills-empty-card
                  className="skills-empty-card w-full h-full rounded-2xl border p-6 sm:p-7 flex flex-col justify-between will-change-transform"
                >
                  {/* Card Header */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="skills-badge font-rubik inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-semibold tracking-tight">
                        {category.label}
                      </span>
                      <span className="hidden sm:inline font-body text-xs font-semibold text-muted">
                        {category.subtitle}
                      </span>
                    </div>
                    <span className="font-body text-[11.5px] font-semibold text-muted tabular-nums">
                      {category.skills.length} skills
                    </span>
                  </div>

                  {/* Bar Graph Plot Area */}
                  <div className="relative flex-1 flex flex-col justify-center gap-3.5 sm:gap-4 my-4">
                    {/* Subtle Vertical Reference Gridlines (aligned over the bar track column) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-[144px] sm:left-[184px] right-[48px] flex"
                    >
                      {GRAPH_GRID_TICKS.map((tick) => (
                        <div
                          key={tick}
                          className="flex-1 border-r border-dashed border-card-border/75 last:border-r-card-border"
                        />
                      ))}
                    </div>

                    {category.skills.map((skill) => (
                      <div
                        key={skill.name}
                        className="relative z-10 flex items-center gap-3 sm:gap-4"
                      >
                        <span className="w-[132px] sm:w-[168px] shrink-0 font-rubik text-xs sm:text-[13.5px] font-semibold tracking-[-0.01em] text-foreground truncate">
                          {skill.name}
                        </span>

                        <div className="skills-bar-track relative flex-1 h-2.5 sm:h-3 rounded-full overflow-hidden">
                          <div
                            data-skill-bar
                            data-level={skill.level}
                            className="skills-bar-fill h-full w-full rounded-full origin-left will-change-transform"
                            style={{ transform: `scaleX(${skill.level / 100})` }}
                          />
                        </div>

                        <span
                          data-skill-value
                          className="skills-value w-9 shrink-0 text-right font-body text-xs font-bold tabular-nums"
                        >
                          {skill.level}%
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Bottom Axis Scale */}
                  <div className="flex items-center gap-3 sm:gap-4 pt-2 border-t border-card-border/70">
                    <span className="w-[132px] sm:w-[168px] shrink-0 font-body text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted">
                      Proficiency
                    </span>
                    <div className="flex-1 flex items-center justify-between font-body text-[10.5px] font-semibold text-muted tabular-nums">
                      <span>0%</span>
                      <span>25%</span>
                      <span>50%</span>
                      <span>75%</span>
                      <span>100%</span>
                    </div>
                    <span className="w-9 shrink-0" aria-hidden="true" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
