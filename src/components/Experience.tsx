import type { CSSProperties } from "react";
import { ACCENT_VAR, type AccentColor } from "./LetterRevealHeading";
import ExperienceMotionWrapper from "../wrappers/ExperienceMotionWrapper";

export interface ExperienceItem {
  id: string;
  accent: AccentColor;
  watermarkDate: string;
  badge: string;
  shortDate: string;
  role: string;
  company: string;
  location: string;
  fullDate: string;
  highlights: readonly string[];
  stack: string;
}

const WORK_EXPERIENCE: readonly ExperienceItem[] = [
  {
    id: "dpl-axian",
    accent: "orange",
    watermarkDate: "2025",
    badge: "Fixed-Term Contract",
    shortDate: "Oct 2025 – Mar 2026",
    role: "Junior Flutter Developer",
    company: "DPL (Outsourced to Axian Group)",
    location: "Islamabad, Pakistan",
    fullDate: "Oct 2025 – Mar 2026",
    highlights: [
      "Shipped cross-platform fintech features in Flutter and GetX across Mixx Senegal and Mixx Tanzania with EN/FR localization and 3 CI/CD build flavors (dev, preprod, prod).",
      "Delivered Bank-to-Wallet / Wallet-to-Bank transfer APIs, a Salary Advance module (eligibility checks, tenure selection, instant disbursement), and an embedded Mini Apps webview framework.",
      "Offloaded JSON parsing and cryptography to background Dart isolates, cutting main-thread latency by 25% and keeping the UI at 60fps.",
      "Used Codacy static analysis to refactor monolithic screens, cutting code duplication by 20% and improving UI rendering by 25%, and wrote unit & widget test suites for core payment flows.",
    ],
    stack: "Flutter · Dart Isolates · GetX · CI/CD · Codacy",
  },
  {
    id: "bx-technologies",
    accent: "purple",
    watermarkDate: "2024",
    badge: "Intern · During University",
    shortDate: "Apr – Oct 2024",
    role: "Front-End Developer Intern",
    company: "BX Technologies",
    location: "Islamabad, Pakistan",
    fullDate: "Apr 2024 – Oct 2024",
    highlights: [
      "Developed responsive, accessible React.js web apps from Figma designs with modular UI components.",
      "Added Framer Motion micro-interactions and route transitions without blocking the main thread.",
      "Reduced initial bundle size and load times with route-based code splitting, image optimization, and component lazy loading.",
    ],
    stack: "React.js · Framer Motion · Figma · Code Splitting",
  },
  {
    id: "cyber-recon",
    accent: "green",
    watermarkDate: "2022",
    badge: "Intern · During University",
    shortDate: "Aug – Dec 2022",
    role: "Front-End Developer Intern",
    company: "Cyber Reconnaissance & Combat",
    location: "Islamabad, Pakistan",
    fullDate: "Aug 2022 – Dec 2022",
    highlights: [
      "Built the Orca Sentiment Analytics Dashboard and security monitoring modules in Angular with interactive filters, time-series charts, and sentiment breakdowns.",
      "Standardized table pagination, status badges, and CSV/data export across shared views using Material UI, PrimeNG, and Bootstrap.",
      "Added reactive forms and JWT role-based route guards, and split features into lazy-loaded feature modules and shared Angular services.",
    ],
    stack: "Angular · PrimeNG · Material UI · Bootstrap · JWT",
  },
];

// Decorative ruler tick marks spaced cleanly across the full track
const AXIS_TICKS = Array.from({ length: 64 }, (_, i) => i);

export default function Experience() {
  return (
    <ExperienceMotionWrapper>
    <section
      id="experience"
      data-experience-section
      aria-labelledby="experience-heading"
      className="relative h-screen w-full bg-transparent text-foreground overflow-hidden"
    >
      {/* Directional Horizontal Motion Blur SVG Filters (X-axis only, driven by live track velocity) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          <filter
            id="exp-motion-blur-card"
            x="-15%"
            y="-15%"
            width="130%"
            height="130%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur
              data-motion-blur-card-node
              in="SourceGraphic"
              stdDeviation="0 0"
            />
          </filter>
          <filter
            id="exp-motion-blur-bg"
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur
              data-motion-blur-bg-node
              in="SourceGraphic"
              stdDeviation="0 0"
            />
          </filter>
        </defs>
      </svg>

      {/* Unified Full-Viewport Stage (Heading + Timeline in One Container — Zero Watermark Clipping) */}
      <div
        data-experience-viewport
        className="relative h-full w-full flex items-end"
      >
        {/* Top-Left Section Heading (Reveals letter-by-letter when the section timeline starts) */}
        <div className="pointer-events-none absolute top-0 inset-x-0 z-30 w-full max-w-7xl mx-auto px-6 sm:px-10 pt-22 sm:pt-24">
          <h2
            id="experience-heading"
            aria-label="Work Experience"
            className="pointer-events-auto font-display font-normal text-4xl sm:text-5xl md:text-6xl tracking-[0.02em] leading-none text-foreground flex flex-wrap items-baseline gap-x-[0.26em]"
          >
            {["Work", "Experience"].map((word, wordIdx) => (
              <span
                key={`${word}-${wordIdx}`}
                aria-hidden="true"
                className="inline-flex items-baseline"
              >
                {Array.from(word).map((char, charIdx) => (
                  <span
                    key={`${word}-${charIdx}`}
                    data-experience-heading-letter
                    className="inline-block will-change-transform"
                  >
                    {char}
                  </span>
                ))}
              </span>
            ))}
          </h2>
        </div>

        <div
          data-experience-track
          className="relative flex items-end will-change-transform px-[65vw] gap-[36vw] pb-[clamp(4.75rem,9vh,7rem)]"
        >
          {/* Full-Span Horizontal Axis Hairline + Subtle Ruler Ticks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 bottom-[clamp(4.75rem,9vh,7rem)] h-px bg-timeline-line"
          >
            {/* Leading Progress Hairline (left edge -> first dot on section enter) */}
            <div
              data-timeline-lead
              className="absolute top-1/2 -translate-y-1/2 h-[1.5px] bg-foreground will-change-transform origin-left"
            />

            {/* Active Scrubbed Progress Hairline (positioned between first & last dot by GSAP) */}
            <div
              data-timeline-progress
              className="absolute top-1/2 -translate-y-1/2 h-[1.5px] bg-foreground will-change-transform origin-left"
            />

            {/* Evenly Spaced Vertical Ruler Ticks */}
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-between px-12">
              {AXIS_TICKS.map((tick) => (
                <span
                  key={tick}
                  className="block w-px h-2.5 bg-timeline-tick/80"
                />
              ))}
            </div>
          </div>

          {/* Experience Milestone Nodes */}
          {WORK_EXPERIENCE.map((item) => (
            <article
              key={item.id}
              data-timeline-node
              data-accent={item.accent}
              style={{ "--card-accent": ACCENT_VAR[item.accent] } as CSSProperties}
              className="relative shrink-0 w-[min(90vw,760px)] flex flex-col items-center font-body"
            >
              {/* Giant Ultra-Light Date Watermark Behind the Card */}
              <span
                aria-hidden="true"
                data-timeline-watermark
                className="experience-watermark pointer-events-none select-none absolute -top-20 sm:-top-[5.25rem] inset-x-0 text-center font-rubik font-extrabold text-[clamp(5.75rem,10.5vw,9.25rem)] leading-none tracking-[-0.04em] whitespace-nowrap z-0 will-change-transform"
              >
                <span
                  data-pointer-parallax-bg
                  className="inline-block will-change-transform"
                >
                  {item.watermarkDate}
                </span>
              </span>

              {/* Floating Editorial Card (Pointer Parallax Outer + Spring Reveal Inner) */}
              <div
                data-pointer-parallax-card
                className="relative z-20 w-full will-change-transform"
              >
                <div
                  data-timeline-card
                  className="experience-card w-full rounded-2xl bg-card border p-5 sm:px-7 sm:py-5 origin-bottom will-change-transform"
                >
                {/* Header Row: Pill Tag + Date */}
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="experience-badge font-rubik inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-semibold tracking-tight">
                    {item.badge}
                  </span>
                  <span className="font-body text-[11.5px] font-semibold text-muted">
                    {item.shortDate} · {item.location}
                  </span>
                </div>

                {/* Role Title */}
                <h3 className="font-rubik text-[17px] sm:text-[19px] font-bold tracking-[-0.02em] leading-snug text-foreground mb-2.5">
                  {item.role}
                </h3>

                {/* Full Resume Highlights */}
                <ul className="font-body space-y-1.5 mb-3.5 text-[12.5px] sm:text-[13px] font-medium leading-[1.52] text-foreground/75">
                  {item.highlights.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="experience-bullet-dot mt-[0.48em] inline-block w-1.5 h-1.5 rounded-full shrink-0"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                {/* Footer Stack Line */}
                <div className="font-body flex items-center gap-1.5 text-[11.5px] font-semibold text-muted pt-2.5 border-t border-card-border/70">
                  <span
                    aria-hidden="true"
                    className="experience-bullet-dot inline-block w-1.5 h-1.5 rounded-full shrink-0"
                  />
                  <span>{item.stack}</span>
                </div>
                </div>
              </div>

              {/* Vertical Connector Stem Down to Axis */}
              <span
                aria-hidden="true"
                data-timeline-stem
                className="experience-stem relative z-10 block w-px h-6 origin-bottom will-change-transform"
              />

              {/* Axis Dot Sitting Centered on the Horizontal Hairline */}
              <span
                aria-hidden="true"
                data-timeline-dot
                className="experience-dot experience-dot-ring relative z-20 block w-2.5 h-2.5 -mb-[5px] rounded-full will-change-transform"
              />

              {/* Milestone Label Directly Below the Axis Dot */}
              <div
                data-timeline-label
                className="absolute top-full left-1/2 -translate-x-1/2 mt-4 text-center whitespace-nowrap"
              >
                <p className="font-rubik text-base sm:text-lg font-bold tracking-[-0.02em] text-foreground leading-tight">
                  {item.company}
                </p>
                <p className="font-body text-xs sm:text-[13px] font-semibold text-muted mt-0.5">
                  {item.fullDate}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
    </ExperienceMotionWrapper>
  );
}
