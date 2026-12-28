import type { CSSProperties } from "react";
import { ACCENT_VAR, type AccentColor } from "./LetterRevealHeading";
import ProjectsMotionWrapper from "../wrappers/ProjectsMotionWrapper";

export interface ProjectSlot {
  id: string;
  indexLabel: string;
  title: string;
  titleLines?: readonly (readonly string[])[];
  highlightWord?: string;
  tagline: string;
  highlights: readonly string[];
  tags: readonly string[];
  accent: AccentColor;
  liveUrl?: string;
  liveLabel?: string;
}

export const PROJECT_SLOTS: readonly ProjectSlot[] = [
  {
    id: "perfumora",
    indexLabel: "01",
    title: "Perfumora",
    tagline: "3D Full-Stack E-Commerce Platform",
    liveUrl: "https://perfumora-fragnance.vercel.app/",
    liveLabel: "Demo",
    highlights: [
      "Created a full-stack e-commerce platform with a 3D WebGL bottle customizer using React Three Fiber, GSAP, custom glass shaders, and procedural Web Audio.",
      "Built a multi-app repository with a Next.js storefront and Vite admin portal sharing a Supabase PostgreSQL backend, Resend receipts, and background removal.",
      "Enforced PostgreSQL RLS with RBAC and wrote an atomic PL/pgSQL RPC with row locking to prevent checkout concurrency race conditions.",
    ],
    tags: [
      "Next.js",
      "React Three Fiber",
      "Three.js",
      "GSAP",
      "TypeScript",
      "Supabase",
      "Tailwind CSS",
    ],
    accent: "purple",
  },
  {
    id: "personal-ai-educator",
    indexLabel: "02",
    title: "Personal AI Educator",
    titleLines: [["Personal"], ["AI", "Educator."]],
    highlightWord: "AI",
    tagline: "AI Learning Platform · Final Year Project",
    highlights: [
      "Built an AI learning platform with Next.js and DeepSeek API structured prompting to generate course curriculum outlines and study notes on demand.",
      "Added automated quiz generation and learner progress tracking, with Framer Motion UI transitions.",
      "Wrote the backend API using NestJS, PostgreSQL, and JWT authentication, and connected the Google Maps API to locate nearby study centers.",
    ],
    tags: [
      "Next.js",
      "NestJS",
      "PostgreSQL",
      "JWT",
      "Framer Motion",
      "DeepSeek API",
      "Google Maps API",
    ],
    accent: "blue",
  },
  {
    id: "diet-app",
    indexLabel: "03",
    title: "Smart Diet App",
    tagline: "On-Device Nutrition & Meal Planner · Final Year Project",
    highlights: [
      "Developed a Flutter app that calculates daily macronutrient targets and generates meal schedules from user biometric profiles.",
      "Integrated an on-device TensorFlow Lite model for dietary log analysis and local ingredient substitutions without server calls.",
      "Connected Firebase Auth, Cloud Firestore real-time sync, and Google Maps API geolocation for user profiles and nutrition tracking.",
    ],
    tags: [
      "Flutter",
      "Firebase Auth",
      "Cloud Firestore",
      "TensorFlow Lite",
      "Google Maps API",
    ],
    accent: "green",
  },
];

function MarqueeSequence({ tags }: { tags: readonly string[] }) {
  // Repeat each tag group enough times inside one half-track so wide viewports never show gaps
  const repeated = [...tags, ...tags];
  return (
    <div className="flex items-center shrink-0">
      {repeated.map((tag, idx) => (
        <span
          key={`${tag}-${idx}`}
          className="inline-flex items-center whitespace-nowrap"
        >
          <span className="font-rubik text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] px-4 sm:px-5">
            {tag}
          </span>
          <span
            aria-hidden="true"
            className="inline-block w-1 h-1 rounded-full bg-background/55 shrink-0"
          />
        </span>
      ))}
    </div>
  );
}

export default function Projects() {
  const totalLabel = String(PROJECT_SLOTS.length).padStart(2, "0");

  return (
    <ProjectsMotionWrapper>
    <section
      id="projects"
      data-projects-section
      aria-label="Selected Projects"
      className="relative h-screen w-full bg-transparent text-foreground overflow-hidden"
    >
      {/* ACT 0: Sliced "PROJECTS" Curtain-Split Intro Overlay */}
      <div
        data-projects-intro
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden px-4 sm:px-8"
      >
        <div className="relative inline-flex items-center justify-center select-none">
          {/* Top Half of "PROJECTS" (slides from left -> center -> splits upward) */}
          <span
            data-projects-slice-top
            className="font-rubik font-black uppercase text-[clamp(3.2rem,14vw,11.5rem)] tracking-[0.06em] leading-[0.9] text-foreground block will-change-transform"
            style={{ clipPath: "inset(0 0 50% 0)" }}
          >
            Projects
          </span>

          {/* Bottom Half of "PROJECTS" (slides from right -> center -> splits downward) */}
          <span
            data-projects-slice-bottom
            className="font-rubik font-black uppercase text-[clamp(3.2rem,14vw,11.5rem)] tracking-[0.06em] leading-[0.9] text-foreground block absolute inset-0 will-change-transform"
            style={{ clipPath: "inset(50% 0 0 0)" }}
          >
            Projects
          </span>

          {/* Horizontal Purple Razor Cut Line */}
          <span
            data-projects-cut-line
            className="projects-cut-line absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[3px] sm:h-[4px] w-[112%] origin-center rounded-full will-change-transform"
          />
        </div>
      </div>

      {/* ACTS 1–3: Full-Viewport Kinetic Editorial Project Slides */}
      <div className="relative z-20 h-full w-full">
        {PROJECT_SLOTS.map((project, idx) => {
          const words = project.title.split(" ");
          const hasHighlightWord = Boolean(project.highlightWord);

          return (
            <article
              key={project.id}
              data-project-slide={idx}
              data-accent={project.accent}
              aria-label={`${project.title} — project ${project.indexLabel} of ${totalLabel}`}
              style={
                {
                  "--project-accent": ACCENT_VAR[project.accent],
                } as CSSProperties
              }
              className="absolute inset-0 h-full w-full flex flex-col justify-center pt-20 pb-8 sm:pt-24 sm:pb-12 overflow-hidden"
            >
              {/* Top Header Rail: Meta Bar + Giant Title / Number + Tagline */}
              <div className="w-full max-w-7xl mx-auto px-5 sm:px-10">
                {/* Meta Bar */}
                <div
                  data-slide-meta
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 mb-3 sm:mb-4 will-change-transform"
                >
                  <p className="font-body text-[10.5px] sm:text-xs font-bold uppercase tracking-[0.2em] text-muted tabular-nums">
                    Selected Work{" "}
                    <span aria-hidden="true" className="mx-1.5 opacity-60">
                      ·
                    </span>
                    {project.indexLabel} / {totalLabel}
                  </p>

                  {project.liveUrl && project.liveLabel && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="projects-live-url inline-flex items-center gap-1 font-body text-[10.5px] sm:text-xs font-bold uppercase tracking-[0.16em]"
                    >
                      <span>{project.liveLabel}</span>
                      <span aria-hidden="true" className="text-[11px] leading-none">
                        ↗
                      </span>
                    </a>
                  )}
                </div>

                {/* Hero Title Row + Right-Aligned Oversized Accent Index */}
                <div className="flex items-start justify-between gap-4 sm:gap-8">
                  <div className="min-w-0 flex-1 overflow-hidden pb-1">
                    <h2
                      data-slide-title
                      aria-label={`${project.title}.`}
                      className="font-rubik font-black uppercase text-[clamp(2.25rem,6.4vw,5.4rem)] tracking-[-0.02em] leading-[1.02] text-foreground will-change-transform"
                    >
                      {project.titleLines ? (
                        <span className="flex flex-col gap-y-[0.06em]">
                          {project.titleLines.map((lineWords, lineIdx) => (
                            <span
                              key={lineIdx}
                              data-slide-title-line
                              className="flex flex-wrap items-center gap-x-[0.26em] will-change-transform"
                            >
                              {lineWords.map((word, wordIdx) => {
                                const isHighlighted =
                                  Boolean(project.highlightWord) &&
                                  word.toLowerCase() ===
                                    project.highlightWord?.toLowerCase();

                                if (isHighlighted) {
                                  return (
                                    <span
                                      key={`${word}-${wordIdx}`}
                                      className="relative inline-flex items-center px-[0.28em] py-[0.03em] leading-[1.04]"
                                    >
                                      {/* Solid Accent Stamp Box Expanding Left -> Right */}
                                      <span
                                        aria-hidden="true"
                                        data-highlight-box
                                        className="projects-accent-bg absolute inset-0 rounded-[2px] origin-left will-change-transform"
                                      />
                                      {/* White Letters Revealing Sequentially Inside the Box */}
                                      <span className="relative z-10 inline-flex items-baseline text-card">
                                        {Array.from(word).map((ch, chIdx) => (
                                          <span
                                            key={chIdx}
                                            data-highlight-letter
                                            className="inline-block will-change-transform"
                                          >
                                            {ch}
                                          </span>
                                        ))}
                                      </span>
                                    </span>
                                  );
                                }

                                return (
                                  <span
                                    key={`${word}-${wordIdx}`}
                                    data-slide-title-word
                                    className="inline-block will-change-transform"
                                  >
                                    {word}
                                  </span>
                                );
                              })}
                            </span>
                          ))}
                        </span>
                      ) : hasHighlightWord ? (
                        <span className="flex flex-wrap items-baseline gap-x-[0.24em] gap-y-[0.1em]">
                          {words.map((word, wordIdx) => {
                            const isHighlighted =
                              word.toLowerCase() ===
                              project.highlightWord?.toLowerCase();
                            const isLast = wordIdx === words.length - 1;
                            return (
                              <span
                                key={`${word}-${wordIdx}`}
                                className={
                                  isHighlighted
                                    ? "projects-accent-bg inline-block px-[0.2em] py-[0.02em] rounded-[2px] leading-[1.02]"
                                    : "inline-block"
                                }
                              >
                                {word}
                                {isLast ? "." : ""}
                              </span>
                            );
                          })}
                        </span>
                      ) : project.liveUrl ? (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:opacity-80 transition-opacity inline-block"
                        >
                          {project.title}.
                        </a>
                      ) : (
                        <span>{project.title}.</span>
                      )}
                    </h2>
                  </div>

                  <span
                    data-slide-index
                    aria-hidden="true"
                    className="projects-accent-text shrink-0 font-rubik font-black text-[clamp(2.25rem,5.5vw,4.75rem)] leading-[0.92] tracking-[-0.03em] tabular-nums will-change-transform"
                  >
                    {project.indexLabel}
                  </span>
                </div>

                {/* Uppercase Accent Tagline */}
                <p
                  data-slide-tagline
                  className="projects-accent-text font-body mt-2.5 sm:mt-3.5 text-[11px] sm:text-xs md:text-[13px] font-bold uppercase tracking-[0.22em] will-change-transform"
                >
                  {project.tagline}
                </p>
              </div>

              {/* Full-Bleed Dark Marquee Ticker Tape */}
              <div
                data-slide-ticker
                aria-label={`${project.title} technologies`}
                className="projects-ticker-bar w-full mt-4 sm:mt-6 py-2.5 sm:py-3 overflow-hidden will-change-transform origin-left"
              >
                <div className="projects-ticker-track">
                  <MarqueeSequence tags={project.tags} />
                  <MarqueeSequence tags={project.tags} />
                </div>
              </div>

              {/* Numbered Editorial Highlight Rows */}
              <div className="w-full max-w-7xl mx-auto px-5 sm:px-10 mt-5 sm:mt-7">
                <ul className="divide-y divide-card-border border-y border-card-border">
                  {project.highlights.map((point, pointIdx) => (
                    <li
                      key={pointIdx}
                      data-slide-row
                      className="projects-row flex items-stretch gap-3 sm:gap-5 py-3 sm:py-4 will-change-transform"
                    >
                      <span
                        aria-hidden="true"
                        data-slide-row-bar
                        className="projects-row-bar w-[3px] shrink-0 rounded-full origin-top will-change-transform"
                      />
                      <span className="projects-row-index font-body text-[11px] sm:text-xs font-bold tabular-nums tracking-[0.08em] pt-[0.2em] shrink-0">
                        {String(pointIdx + 1).padStart(2, "0")}
                      </span>
                      <p className="font-body text-[12.5px] sm:text-[15px] md:text-[15.5px] font-medium leading-[1.52] text-foreground/85">
                        {point}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </section>
    </ProjectsMotionWrapper>
  );
}
