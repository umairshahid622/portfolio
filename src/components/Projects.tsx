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
      className="relative h-screen w-full bg-transparent text-foreground overflow-hidden"
    >
      {/* Top-Left Section Heading */}
      <div className="pointer-events-none absolute top-0 inset-x-0 z-30 w-full max-w-7xl mx-auto px-6 sm:px-10 pt-22 sm:pt-24">
        <h2
          id="projects-heading"
          className="pointer-events-auto font-display font-normal text-4xl sm:text-5xl md:text-6xl tracking-[0.02em] leading-none text-foreground"
        >
          <span className="text-purple">My</span> Projects
        </h2>
      </div>

      {/* Main Split Stage: Vertical Card Reel (Left) + Staggered Title (Right) */}
      <div className="relative h-full w-full max-w-7xl mx-auto px-6 sm:px-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-0">
        {/* Left Column: Vertical Film-Reel of Showcase Cards */}
        <div
          data-projects-reel-viewport
          className="projects-reel-mask lg:col-span-7 relative h-full w-full overflow-hidden flex items-center"
        >
          <div
            data-projects-reel-track
            className="absolute inset-x-0 top-1/2 flex flex-col items-center lg:items-start will-change-transform"
            style={{
              marginTop: 28,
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
                className="projects-reel-card w-full max-w-[620px] rounded-2xl border p-5 sm:p-6 flex flex-col shrink-0 will-change-transform"
              >
                {/* Top Tagline Header */}
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-card-border/70">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="projects-bullet-dot inline-block w-2 h-2 rounded-full shrink-0"
                    />
                    <p className="font-rubik text-sm sm:text-[15px] font-bold tracking-[-0.015em] text-foreground truncate">
                      {project.tagline}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${project.title} live site in a new tab`}
                        className="projects-live-link group font-rubik inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold tracking-tight leading-none"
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
                    <span className="projects-tag-pill font-body shrink-0 inline-flex items-center rounded-md border px-2 py-1 text-[10.5px] font-bold tabular-nums leading-none">
                      {project.indexLabel}
                    </span>
                  </div>
                </div>

                {/* Project Highlights Bullet Points */}
                <ul className="font-body space-y-2.5 py-4 text-[12.5px] sm:text-[13.5px] font-medium leading-[1.52] text-foreground/80">
                  {project.highlights.map((point, pointIdx) => (
                    <li key={pointIdx} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="projects-bullet-dot mt-[0.52em] inline-block w-1.5 h-1.5 rounded-full shrink-0"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                {/* Bottom Tech Tags */}
                <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-card-border/70">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="projects-tag-pill font-body inline-flex items-center rounded-md border px-2.5 py-1 text-[11px] font-semibold tracking-tight leading-none"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Right Column: Counter & Staggered Project Titles */}
        <div
          data-projects-right-panel
          style={
            {
              "--project-accent": ACCENT_VAR[initialProject.accent],
            } as CSSProperties
          }
          className="lg:col-span-5 relative flex items-center lg:pl-10 pt-4 lg:pt-14"
        >
          {/* Stacked Counter + Staggered Letter Title Slots */}
          <div className="w-full">
            {/* Project Index Counter: 01 / 03 */}
            <div className="font-body text-xs sm:text-sm font-bold tracking-[0.2em] mb-3 tabular-nums flex items-center">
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
            <div className="relative w-full min-h-[4.5rem] sm:min-h-[6rem]">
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
                    className="absolute inset-x-0 top-0 font-display font-normal text-[clamp(1.75rem,3vw,2.75rem)] tracking-[0.02em] leading-[1.08] text-foreground flex flex-wrap items-baseline gap-x-[0.26em] will-change-transform"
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
