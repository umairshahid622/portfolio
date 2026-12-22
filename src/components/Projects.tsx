import { useState, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AppButton from "./AppButton";
import { AppIcon } from "./AppIcon";
import { cn } from "../utils/cn";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface ProjectDeck {
  id: string;
  anchorId: string;
  number: string;
  title: string;
  subtitle: string;
  category: string;
  plate: string;
  plateClass: string;
  accentHex: string;
  accentClass: string;
  badgeClass: string;
  stack: string[];
  highlights: string[];
  metric: string;
  liveUrl?: string;
  githubUrl: string;
}

export const PROJECT_DECKS: readonly ProjectDeck[] = [
  {
    id: "perfumora",
    anchorId: "project-perfumora",
    number: "01",
    title: "PERFUMORA 3D",
    subtitle: "3D Full-Stack E-Commerce Platform",
    category: "WEBGL · FULL-STACK",
    plate: "/assets/plates/deck-nose-01.png",
    plateClass: "scale-[1.13] -translate-y-[7.2%]",
    accentHex: "#00e5c7",
    accentClass: "text-secondary",
    badgeClass: "border-secondary/60 bg-secondary/15 text-secondary",
    stack: ["Next.js", "React Three Fiber", "Three.js", "GSAP", "TypeScript", "Supabase", "Tailwind CSS"],
    highlights: [
      "Built a 3D WebGL bottle customizer using React Three Fiber, GSAP, custom glass shaders, and procedural Web Audio.",
      "Architected a multi-app repo pairing a Next.js storefront and Vite admin portal on a shared Supabase PostgreSQL backend with Resend receipts.",
      "Enforced PostgreSQL RLS with RBAC and wrote an atomic PL/pgSQL RPC with row locking to prevent checkout race conditions.",
    ],
    metric: "ATOMIC PL/pgSQL + WEBGL SHADERS",
    liveUrl: "https://perfumora-fragnance.vercel.app",
    githubUrl: "https://github.com/umairshahid622",
  },
  {
    id: "ai-educator",
    anchorId: "project-ai-educator",
    number: "02",
    title: "PERSONAL AI EDUCATOR",
    subtitle: "Adaptive AI Learning Platform (FYP)",
    category: "AI · NESTJS · NEXT.JS",
    plate: "/assets/plates/deck-nose-02.png",
    plateClass: "scale-[1.06] -translate-y-[3.2%]",
    accentHex: "#d6ff00",
    accentClass: "text-primary",
    badgeClass: "border-primary/60 bg-primary/15 text-primary",
    stack: ["Next.js", "NestJS", "PostgreSQL", "JWT", "Framer Motion", "DeepSeek API", "Google Maps API"],
    highlights: [
      "Engineered structured DeepSeek API prompting pipelines to generate complete course curriculum outlines and study notes on demand.",
      "Built automated quiz generation, learner progress tracking, and fluid Framer Motion state transitions.",
      "Wrote the NestJS + PostgreSQL backend with JWT authentication and Google Maps API integration for nearby study centers.",
    ],
    metric: "STRUCTURED AI CURRICULUM ENGINE",
    githubUrl: "https://github.com/umairshahid622",
  },
  {
    id: "diet-app",
    anchorId: "project-diet-app",
    number: "03",
    title: "DIET APP",
    subtitle: "On-Device ML Nutrition Mobile App (FYP)",
    category: "FLUTTER · TFLITE · ML",
    plate: "/assets/plates/deck-nose-03.png",
    plateClass: "scale-[1.07] -translate-y-[3.8%]",
    accentHex: "#ff2a85",
    accentClass: "text-tertiary",
    badgeClass: "border-tertiary/60 bg-tertiary/15 text-tertiary",
    stack: ["Flutter", "Firebase Auth", "Cloud Firestore", "TensorFlow Lite", "Google Maps API"],
    highlights: [
      "Developed a cross-platform Flutter app calculating daily macronutrient targets and meal schedules from user biometric profiles.",
      "Integrated an on-device TensorFlow Lite model for dietary log analysis and local ingredient substitutions with zero server round-trips.",
      "Connected Firebase Auth, Cloud Firestore real-time sync, and Google Maps API geolocation for nutrition tracking.",
    ],
    metric: "ON-DEVICE TENSORFLOW LITE",
    githubUrl: "https://github.com/umairshahid622",
  },
  {
    id: "mixx-fintech",
    anchorId: "project-mixx-fintech",
    number: "04",
    title: "MIXX FINTECH",
    subtitle: "Regional Mobile Money Apps (DPL / Axian)",
    category: "FINTECH · FLUTTER · 60FPS",
    plate: "/assets/plates/deck-nose-04.png",
    plateClass: "scale-[1.20] -translate-y-[9.8%]",
    accentHex: "#00e5c7",
    accentClass: "text-secondary",
    badgeClass: "border-secondary/60 bg-secondary/15 text-secondary",
    stack: ["Flutter", "Dart Isolates", "GetX", "REST APIs", "3 CI/CD Flavors", "Codacy", "Unit & Widget Tests"],
    highlights: [
      "Shipped cross-platform fintech features across Mixx Senegal and Mixx Tanzania with EN/FR localization and dev/preprod/prod CI/CD flavors.",
      "Delivered Bank-to-Wallet / Wallet-to-Bank APIs, Salary Advance eligibility & disbursement, and an embedded Mini Apps webview framework.",
      "Offloaded JSON parsing & cryptography to background Dart isolates—cutting main-thread latency by 25% while holding 60fps.",
    ],
    metric: "60FPS · -25% MAIN-THREAD LATENCY",
    githubUrl: "https://github.com/umairshahid622",
  },
] as const;

export default function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const [flippedDecks, setFlippedDecks] = useState<Record<string, boolean>>({});

  const toggleFlip = (id: string) => {
    setFlippedDecks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) return;

      const cards = section.querySelectorAll<HTMLElement>(".project-deck-slot");
      if (!cards.length) return;

      gsap.from(cards, {
        y: 36,
        duration: 0.65,
        stagger: 0.09,
        ease: "expo.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative z-20 w-full griptape-wall text-foreground overflow-hidden"
    >
      {/* Signature Hot-Pink Skate-Shop Checker Divider */}
      <div className="checker-strip-pink w-full border-y border-[#070709]" aria-hidden="true" />

      <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 md:px-12 py-16 sm:py-20 md:py-24">
        {/* Section Masthead */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-14">
          <div>
            <h2 className="font-display uppercase text-4xl sm:text-5xl md:text-6xl leading-[0.95] tracking-tight text-foreground">
              FEATURED{" "}
              <span className="text-tertiary">DECKS</span>
            </h2>
            <p className="mt-3 text-base sm:text-lg text-muted max-w-2xl font-sans">
              Shipped full-stack web platforms, on-device ML mobile apps, and 3D WebGL experiences.
              Pull any deck off the rack to inspect architecture, security, and live demos.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] px-3 py-1.5 rounded border border-secondary/40 bg-secondary/10 text-secondary">
              <span>CLICK DECK TO FLIP SPECS</span>
              <AppIcon icon="rotate-cw" className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>

        {/* Wall Rack Container with Double Brushed-Steel Mounting Bars */}
        <div className="relative">
          {/* Upper & Lower Brushed-Steel Mounting Rails behind desktop decks */}
          <div
            aria-hidden="true"
            className="hidden lg:block steel-mounting-bar absolute -inset-x-12 top-[24%] h-7 z-0 opacity-90"
          />
          <div
            aria-hidden="true"
            className="hidden lg:block steel-mounting-bar absolute -inset-x-12 bottom-[20%] h-7 z-0 opacity-85"
          />

          {/* 4-Deck Interactive Rack Grid */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-5">
            {PROJECT_DECKS.map((deck) => {
              const isFlipped = Boolean(flippedDecks[deck.id]);
              return (
                <article
                  key={deck.id}
                  id={deck.anchorId}
                  className="project-deck-slot deck-perspective group relative h-[530px] sm:h-[550px]"
                >
                  <div
                    data-flipped={isFlipped ? "true" : "false"}
                    className="deck-card-inner relative w-full h-full"
                  >
                    {/* ================= FRONT FACE: SILKSCREEN SKATEBOARD DECK ================= */}
                    <div
                      onClick={() => toggleFlip(deck.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          toggleFlip(deck.id);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-expanded={isFlipped}
                      aria-label={`${deck.title} — ${deck.subtitle}. Activate to flip deck and inspect technical architecture.`}
                      className={cn(
                        "deck-face absolute inset-0 w-full h-full rounded-[92px] sm:rounded-[104px] border-2 border-[#d6b68a]/80 bg-[#0d0e10] overflow-hidden flex flex-col justify-between shadow-[0_22px_50px_rgba(0,0,0,0.82)] transition-transform duration-300 group-hover:-translate-y-2 cursor-pointer"
                      )}
                    >
                      {/* Top Silkscreen Artwork Plate */}
                      <div className="relative w-full h-[56%] overflow-hidden bg-[#141516]">
                        <img
                          src={deck.plate}
                          alt={`${deck.title} silkscreen deck graphic`}
                          className={cn(
                            "w-full h-full object-cover object-top origin-top select-none",
                            deck.plateClass
                          )}
                          draggable={false}
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-[#0d0e10]" />

                        {/* Stencil Deck Number & Title over Nose */}
                        <div className="absolute inset-x-4 top-[22%] flex flex-col items-center text-center drop-shadow-[0_3px_12px_rgba(0,0,0,0.96)]">
                          <span
                            className="font-heading font-bold italic text-3xl leading-none"
                            style={{ color: deck.accentHex }}
                          >
                            {deck.number}
                          </span>
                          <h3 className="mt-1 font-heading font-bold italic uppercase text-[26px] leading-[0.94] tracking-tight text-foreground">
                            {deck.title}
                          </h3>
                        </div>
                      </div>

                      {/* Lower Grip-Tape Rail Tag & Actions */}
                      <div className="relative z-10 flex-1 px-6 pb-8 pt-2 flex flex-col items-center text-center justify-between bg-[#0d0e10]">
                        <div>
                          <span
                            className={cn(
                              "inline-block font-mono text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-0.5 rounded border",
                              deck.badgeClass
                            )}
                          >
                            {deck.category}
                          </span>
                          <p className="mt-2.5 text-sm font-sans font-medium text-foreground/90 leading-snug">
                            {deck.subtitle}
                          </p>
                          <p className="mt-2 font-mono text-[11px] font-semibold tracking-wider text-primary">
                            {deck.metric}
                          </p>
                        </div>

                        {/* Top 4 Stack Pills */}
                        <div className="flex flex-wrap justify-center gap-1.5 my-2">
                          {deck.stack.slice(0, 4).map((tech) => (
                            <span
                              key={tech}
                              className="px-2 py-0.5 rounded bg-surface border border-foreground/15 font-mono text-[10px] text-foreground/85"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        {/* Bottom Rail Action Strip */}
                        <div className="w-full flex items-center justify-center gap-2 pt-1">
                          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-foreground text-[#0b0c0d] font-heading font-bold italic uppercase text-sm tracking-wider">
                            <span>FLIP FOR SPECS</span>
                            <AppIcon icon="rotate-cw" className="w-3.5 h-3.5" />
                          </span>
                          {deck.liveUrl && (
                            <a
                              href={deck.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-primary text-[#0b0c0d] font-heading font-bold italic uppercase text-sm tracking-wider hover:bg-secondary transition-colors"
                            >
                              <span>LIVE</span>
                              <AppIcon icon="arrow-up-right" className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* ================= BACK FACE: GRIP-TAPE ARCHITECTURAL SPEC SHEET ================= */}
                    <div className="deck-face deck-face-back absolute inset-0 w-full h-full rounded-[44px] border-2 border-primary/80 bg-[#0d0e10] p-6 flex flex-col justify-between shadow-[0_24px_56px_rgba(0,0,0,0.92)] overflow-hidden">
                      <div className="halftone-corner absolute top-0 right-0 w-36 h-36 pointer-events-none" aria-hidden="true" />
                      <div className="relative z-10">
                        <div className="flex items-center justify-between gap-2 pb-3 border-b border-foreground/15">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="font-heading font-bold italic text-xl leading-none shrink-0"
                              style={{ color: deck.accentHex }}
                            >
                              {deck.number}
                            </span>
                            <h3 className="font-heading font-bold italic uppercase text-2xl leading-tight text-foreground truncate">
                              {deck.title}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleFlip(deck.id)}
                            aria-label={`Flip ${deck.title} back to artwork`}
                            className="inline-flex items-center gap-1 shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full border border-foreground/25 text-xs font-mono uppercase text-foreground/85 hover:border-primary hover:text-primary transition-colors cursor-pointer"
                          >
                            <span>BACK</span>
                            <AppIcon icon="rotate-ccw" className="w-3 h-3" />
                          </button>
                        </div>

                        <ul className="mt-4 space-y-2.5 text-left">
                          {deck.highlights.map((item, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-[13px] leading-snug text-foreground/90 font-sans"
                            >
                              <span
                                className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0"
                                style={{ backgroundColor: deck.accentHex }}
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-3 border-t border-foreground/15 space-y-3">
                        <div className="flex flex-wrap gap-1.5">
                          {deck.stack.map((tech) => (
                            <span
                              key={tech}
                              className="px-2 py-0.5 rounded bg-surface border border-foreground/15 font-mono text-[10px] text-secondary"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-2">
                          {deck.liveUrl && (
                            <AppButton
                              href={deck.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              variant="primary"
                              size="sm"
                              icon="external-link"
                              iconPosition="right"
                              className="flex-1 !rounded-full !font-heading !font-bold !italic !text-sm"
                            >
                              LIVE DEMO
                            </AppButton>
                          )}
                          <AppButton
                            href={deck.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            variant="outline"
                            size="sm"
                            icon="github"
                            iconPosition="left"
                            className={cn(
                              "!rounded-full !border-foreground/50 !font-heading !font-bold !italic !text-sm",
                              deck.liveUrl ? "px-3.5" : "flex-1"
                            )}
                          >
                            GITHUB
                          </AppButton>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Credentials Rail Plaque: Verified Education & Certification */}
        <div className="mt-14 pt-8 border-t border-foreground/15 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative overflow-hidden flex items-center justify-between gap-4 p-5 rounded-xl bg-surface/95 border border-foreground/20">
            <div className="halftone-corner absolute top-0 right-0 w-28 h-28 pointer-events-none" aria-hidden="true" />
            <div className="relative z-10">
              <h3 className="font-heading font-bold italic uppercase text-2xl text-foreground">
                Bahria University
              </h3>
              <p className="mt-0.5 text-sm text-muted font-sans">
                Bachelor of Science in Information Technology · Islamabad, Pakistan
              </p>
            </div>
            <span className="relative z-10 font-mono text-xs font-bold px-3 py-1 rounded border border-tertiary/45 bg-tertiary/10 text-tertiary shrink-0">
              2021 – 2025
            </span>
          </div>

          <div className="relative overflow-hidden flex items-center justify-between gap-4 p-5 rounded-xl bg-surface/95 border border-foreground/20">
            <div className="halftone-corner absolute top-0 right-0 w-28 h-28 pointer-events-none" aria-hidden="true" />
            <div className="relative z-10">
              <h3 className="font-heading font-bold italic uppercase text-2xl text-foreground">
                Meta Front-End Developer
              </h3>
              <p className="mt-0.5 text-sm text-muted font-sans">
                Professional Certificate · Coursera
              </p>
            </div>
            <a
              href="https://coursera.org/share/abb817baa2ff26cbc3d36c3793393dea"
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 inline-flex items-center gap-1.5 font-heading font-bold italic uppercase text-sm tracking-wider px-3.5 py-2 rounded-full border border-primary/60 text-primary hover:bg-primary hover:text-[#0b0c0d] transition-colors shrink-0"
            >
              <span>VERIFY</span>
              <AppIcon icon="arrow-up-right" className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Lime Checker Accent Transition into Skills */}
      <div className="checker-strip-lime w-full border-t border-[#070709]" aria-hidden="true" />
    </section>
  );
}
