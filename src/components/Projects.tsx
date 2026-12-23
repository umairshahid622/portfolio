import type { CSSProperties } from "react";
import { ACCENT_VAR, type AccentColor } from "./LetterRevealHeading";

export interface ProjectSlot {
  id: string;
  indexLabel: string;
  title: string;
  tagline: string;
  highlights: readonly string[];
  tags: readonly string[];
  accent: AccentColor;
  liveUrl?: string;
}

export const PROJECT_SLOTS: readonly ProjectSlot[] = [
  {
    id: "perfumora",
    indexLabel: "01",
    title: "Perfumora",
    tagline: "3D Full-Stack E-Commerce Platform",
    liveUrl: "https://perfumora-fragnance.vercel.app/",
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

// Vertical gap between naturally-sized cards in the left vertical reel (px)
const REEL_CARD_GAP = 56;

export default function Projects() {
  const totalLabel = String(PROJECT_SLOTS.length).padStart(2, "0");
  const initialProject = PROJECT_SLOTS[0];

  return (
    <section
      id="projects"
      data-projects-section
      aria-labelledby="projects-heading"
      className="relative h-screen w-full bg-transparent text-foreground overflow-hidden flex flex-col lg:block"
    >
      {/* Top-Left Section Heading (normal flow on mobile/tablet so cards never overlap; absolute rail on lg+) */}
      <div className="pointer-events-none shrink-0 lg:absolute lg:top-0 lg:inset-x-0 z-30 w-full max-w-7xl mx-auto px-5 sm:px-10 pt-20 sm:pt-24">
        <h2
          id="projects-heading"
          className="pointer-events-auto font-display font-normal text-4xl sm:text-5xl md:text-6xl tracking-[0.02em] leading-none text-foreground"
        >
          <span className="text-purple">My</span> Projects
        </h2>
      </div>

      {/* Main Responsive Stage: Stacked (Title -> Card Reel) on <lg; Split (Card Reel | Title) on lg+ */}
      <div className="relative flex-1 min-h-0 lg:h-full w-full max-w-7xl mx-auto px-5 sm:px-10 flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-2 lg:gap-0 pb-4 lg:pb-0">
        {/* Card Reel Column (Bottom flex-1 on <lg, Left 7 cols on lg+) */}
        <div
          data-projects-reel-viewport
          className="projects-reel-mask order-2 lg:order-1 flex-1 min-h-0 lg:flex-none lg:col-span-7 relative lg:h-full w-full overflow-hidden flex items-center"
        >
          <div
            data-projects-reel-track
            className="absolute inset-x-0 top-[42%] lg:top-1/2 flex flex-col items-center lg:items-start lg:mt-[28px] will-change-transform"
            style={{
              gap: REEL_CARD_GAP,
            }}
          >
            {PROJECT_SLOTS.map((project, idx) => (
              <article
                key={project.id}
                data-project-card
                data-project-index={idx}
                data-accent={project.accent}
                aria-label={`${project.title} showcase card`}
                style={
                  {
                    "--project-accent": ACCENT_VAR[project.accent],
                  } as CSSProperties
                }
                className="projects-reel-card w-full max-w-[620px] rounded-2xl border p-4 sm:p-6 flex flex-col shrink-0 will-change-transform"
              >
                {/* Top Tagline Header */}
                <div className="flex items-center justify-between gap-2.5 sm:gap-3 pb-2.5 sm:pb-3 border-b border-card-border/70">
                  <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="projects-bullet-dot inline-block w-2 h-2 rounded-full shrink-0"
                    />
                    <p className="font-rubik text-[13px] sm:text-[15px] font-bold tracking-[-0.015em] leading-snug text-foreground sm:truncate">
                      {project.tagline}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${project.title} live site in a new tab`}
                        className="projects-live-link group font-rubik inline-flex items-center gap-1 rounded-md border px-2 sm:px-2.5 py-1 text-[10.5px] sm:text-[11px] font-semibold tracking-tight leading-none"
                      >
                        <span>Live</span>
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 12 12"
                          fill="none"
                          className="w-2.5 h-2.5 transition-transform duration-200 group-hover:translate-x-[1px] group-hover:-translate-y-[1px]"
                        >
                          <path
                            d="M3.5 8.5L8.5 3.5M8.5 3.5H4.25M8.5 3.5V7.75"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </a>
                    )}
                    <span className="projects-tag-pill font-body shrink-0 inline-flex items-center rounded-md border px-1.5 sm:px-2 py-1 text-[10px] sm:text-[10.5px] font-bold tabular-nums leading-none">
                      {project.indexLabel}
                    </span>
                  </div>
                </div>

                {/* Project Highlights Bullet Points */}
                <ul className="font-body space-y-2 sm:space-y-2.5 py-3 sm:py-4 text-[12px] sm:text-[13.5px] font-medium leading-[1.46] sm:leading-[1.52] text-foreground/80">
                  {project.highlights.map((point, pointIdx) => (
                    <li key={pointIdx} className="flex items-start gap-2 sm:gap-2.5">
                      <span
                        aria-hidden="true"
                        className="projects-bullet-dot mt-[0.5em] inline-block w-1.5 h-1.5 rounded-full shrink-0"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                {/* Bottom Tech Tags */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2.5 sm:pt-3 border-t border-card-border/70">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="projects-tag-pill font-body inline-flex items-center rounded-md border px-2 sm:px-2.5 py-0.5 sm:py-1 text-[10.5px] sm:text-[11px] font-semibold tracking-tight leading-none"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Counter & Staggered Project Titles (Top strip below heading on <lg, Right 5 cols on lg+) */}
        <div
          data-projects-right-panel
          style={
            {
              "--project-accent": ACCENT_VAR[initialProject.accent],
            } as CSSProperties
          }
          className="order-1 lg:order-2 shrink-0 lg:col-span-5 relative flex items-center pt-3 sm:pt-4 lg:pl-10 lg:pt-14"
        >
          {/* Stacked Counter + Staggered Letter Title Slots */}
          <div className="w-full">
            {/* Project Index Counter: 01 / 03 */}
            <div className="font-body text-xs sm:text-sm font-bold tracking-[0.2em] mb-1.5 sm:mb-2 lg:mb-3 tabular-nums flex items-center">
              <span className="relative inline-block w-7 h-5 overflow-hidden">
                {PROJECT_SLOTS.map((project, idx) => (
                  <span
                    key={project.id}
                    data-project-counter-slot={idx}
                    style={
                      {
                        "--project-accent": ACCENT_VAR[project.accent],
                      } as CSSProperties
                    }
                    className="projects-accent-text absolute inset-0 inline-flex items-center will-change-transform"
                  >
                    {project.indexLabel}
                  </span>
                ))}
              </span>
              <span className="text-muted/65 mx-1">/</span>
              <span className="text-muted/75">{totalLabel}</span>
            </div>

            {/* Reduced Display Project Titles (fade up on exit, stagger letters in on enter) */}
            <div className="relative w-full min-h-[2.4rem] sm:min-h-[3.25rem] lg:min-h-[6rem]">
              {PROJECT_SLOTS.map((project, idx) => {
                const words = project.title.split(" ");
                const titleContent = words.map((word, wordIdx) => {
                  const isLastWord = wordIdx === words.length - 1;
                  return (
                    <span
                      key={`${word}-${wordIdx}`}
                      aria-hidden="true"
                      className="inline-flex items-baseline"
                    >
                      {Array.from(word).map((char, charIdx) => (
                        <span
                          key={`${word}-${charIdx}`}
                          data-project-letter
                          className="inline-block will-change-transform"
                        >
                          {char}
                        </span>
                      ))}
                      {isLastWord && (
                        <span
                          data-project-letter
                          className="projects-accent-text inline-block will-change-transform"
                        >
                          .
                        </span>
                      )}
                    </span>
                  );
                });

                return (
                  <h3
                    key={project.id}
                    data-project-title-slot={idx}
                    aria-label={project.title}
                    style={
                      {
                        "--project-accent": ACCENT_VAR[project.accent],
                      } as CSSProperties
                    }
                    className="absolute inset-x-0 top-0 font-display font-normal text-[clamp(1.55rem,5.8vw,2.75rem)] lg:text-[clamp(1.75rem,3vw,2.75rem)] tracking-[0.02em] leading-[1.08] text-foreground flex flex-wrap items-baseline gap-x-[0.26em] will-change-transform"
                  >
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit ${project.title} live website`}
                        className="projects-title-link inline-flex flex-wrap items-baseline gap-x-[0.26em] focus-visible:outline-none"
                      >
                        {titleContent}
                      </a>
                    ) : (
                      titleContent
                    )}
                  </h3>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
