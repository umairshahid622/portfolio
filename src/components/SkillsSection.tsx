import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ACCENT_VAR, type AccentColor } from "./LetterRevealHeading";
import { SkillCardVisual, type SkillVisualId } from "./SkillCardVisuals";

type ConceptIconKind =
  | "a11y"
  | "state"
  | "blocks"
  | "cpu"
  | "layers"
  | "globe"
  | "webview"
  | "api"
  | "check"
  | "review"
  | "split"
  | "bolt";

interface SkillItem {
  name: string;
  src?: string;
  concept?: ConceptIconKind;
}

interface TechIcon {
  name: string;
  src: string;
}

interface SkillDeckSlot {
  id: SkillVisualId;
  eyebrow: string;
  title: string;
  techIcons: readonly TechIcon[];
  skills: readonly SkillItem[];
  accent: AccentColor;
  stackRotate: number;
  stackOffsetX: number;
  stackOffsetY: number;
}

interface CardGeometry {
  left: number;
  top: number;
  width: number;
  height: number;
  rotation: number;
}

interface ExpandedState {
  index: number;
  origin: CardGeometry;
}

// 5 collector-card slots matching our 5-color Resume palette and complete resume skills
const SKILL_DECK_SLOTS: readonly SkillDeckSlot[] = [
  {
    id: "core-tech-stack",
    eyebrow: "01 · PRIMARY",
    title: "Core Tech Stack",
    techIcons: [
      { name: "React.js", src: "/icons/tech/react.svg" },
      { name: "Next.js", src: "/icons/tech/nextjs.svg" },
      { name: "Flutter", src: "/icons/tech/flutter.svg" },
      { name: "Dart", src: "/icons/tech/dart.svg" },
      { name: "Node.js", src: "/icons/tech/nodejs.svg" },
    ],
    skills: [
      { name: "React.js", src: "/icons/tech/react.svg" },
      { name: "Next.js", src: "/icons/tech/nextjs.svg" },
      { name: "Flutter", src: "/icons/tech/flutter.svg" },
      { name: "Dart", src: "/icons/tech/dart.svg" },
      { name: "Node.js", src: "/icons/tech/nodejs.svg" },
      { name: "NestJS", src: "/icons/tech/nestjs.svg" },
      { name: "PostgreSQL", src: "/icons/tech/postgresql.svg" },
      { name: "MongoDB", src: "/icons/tech/mongodb.svg" },
      { name: "TypeScript", src: "/icons/tech/typescript.svg" },
    ],
    accent: "green",
    stackRotate: -2.8,
    stackOffsetX: -8,
    stackOffsetY: 3,
  },
  {
    id: "frontend-web",
    eyebrow: "02 · INTERFACE",
    title: "Frontend & Web",
    techIcons: [
      { name: "React.js", src: "/icons/tech/react.svg" },
      { name: "Next.js", src: "/icons/tech/nextjs.svg" },
      { name: "Angular", src: "/icons/tech/angular.svg" },
      { name: "TypeScript", src: "/icons/tech/typescript.svg" },
      { name: "JavaScript", src: "/icons/tech/javascript.svg" },
    ],
    skills: [
      { name: "React.js", src: "/icons/tech/react.svg" },
      { name: "Next.js", src: "/icons/tech/nextjs.svg" },
      { name: "Angular", src: "/icons/tech/angular.svg" },
      { name: "TypeScript", src: "/icons/tech/typescript.svg" },
      { name: "JavaScript", src: "/icons/tech/javascript.svg" },
      { name: "HTML5", src: "/icons/tech/html5.svg" },
      { name: "CSS3", src: "/icons/tech/css3.svg" },
      { name: "SCSS", src: "/icons/tech/sass.svg" },
      { name: "Accessibility (WCAG/ARIA)", concept: "a11y" },
      { name: "Tailwind CSS", src: "/icons/tech/tailwindcss.svg" },
      { name: "Framer Motion", src: "/icons/tech/framer.svg" },
      { name: "GSAP", src: "/icons/tech/gsap.svg" },
      { name: "React Three Fiber", src: "/icons/tech/threejs.svg" },
      { name: "Three.js", src: "/icons/tech/threejs.svg" },
      { name: "Material UI", src: "/icons/tech/mui.svg" },
      { name: "PrimeNG", src: "/icons/tech/primeng.svg" },
      { name: "Bootstrap", src: "/icons/tech/bootstrap.svg" },
    ],
    accent: "blue",
    stackRotate: 2.1,
    stackOffsetX: 6,
    stackOffsetY: -2,
  },
  {
    id: "mobile-state",
    eyebrow: "03 · CROSS-PLATFORM",
    title: "Mobile & State",
    techIcons: [
      { name: "Flutter", src: "/icons/tech/flutter.svg" },
      { name: "Dart", src: "/icons/tech/dart.svg" },
      { name: "TensorFlow Lite", src: "/icons/tech/tensorflow.svg" },
      { name: "Firebase", src: "/icons/tech/firebase.svg" },
      { name: "Android", src: "/icons/tech/android.svg" },
    ],
    skills: [
      { name: "Flutter", src: "/icons/tech/flutter.svg" },
      { name: "Dart", src: "/icons/tech/dart.svg" },
      { name: "GetX", concept: "state" },
      { name: "Bloc", concept: "blocks" },
      { name: "Provider", concept: "state" },
      { name: "Dart Isolates", concept: "cpu" },
      { name: "Multi-Flavor Builds", concept: "layers" },
      { name: "Localization", concept: "globe" },
      { name: "TensorFlow Lite", src: "/icons/tech/tensorflow.svg" },
      { name: "Embedded WebViews", concept: "webview" },
    ],
    accent: "purple",
    stackRotate: -1.6,
    stackOffsetX: -5,
    stackOffsetY: 1,
  },
  {
    id: "backend-dbs",
    eyebrow: "04 · ARCHITECTURE",
    title: "Backend & DBs",
    techIcons: [
      { name: "Node.js", src: "/icons/tech/nodejs.svg" },
      { name: "NestJS", src: "/icons/tech/nestjs.svg" },
      { name: "Express.js", src: "/icons/tech/express.svg" },
      { name: "PostgreSQL", src: "/icons/tech/postgresql.svg" },
      { name: "Supabase", src: "/icons/tech/supabase.svg" },
    ],
    skills: [
      { name: "Node.js", src: "/icons/tech/nodejs.svg" },
      { name: "NestJS", src: "/icons/tech/nestjs.svg" },
      { name: "Express.js", src: "/icons/tech/express.svg" },
      { name: "RESTful APIs", concept: "api" },
      { name: "PostgreSQL", src: "/icons/tech/postgresql.svg" },
      { name: "Supabase", src: "/icons/tech/supabase.svg" },
      { name: "MongoDB", src: "/icons/tech/mongodb.svg" },
      { name: "MySQL", src: "/icons/tech/mysql.svg" },
      { name: "Firebase Auth", src: "/icons/tech/firebase.svg" },
      { name: "Cloud Firestore", src: "/icons/tech/firebase.svg" },
      { name: "JWT Authentication", src: "/icons/tech/jwt.svg" },
    ],
    accent: "orange",
    stackRotate: 1.9,
    stackOffsetX: 5,
    stackOffsetY: -1,
  },
  {
    id: "quality-cloud",
    eyebrow: "05 · DELIVERY",
    title: "Quality & Cloud",
    techIcons: [
      { name: "Jest", src: "/icons/tech/jest.svg" },
      { name: "Testing Library", src: "/icons/tech/testinglibrary.svg" },
      { name: "Playwright", src: "/icons/tech/playwright.svg" },
      { name: "Codacy", src: "/icons/tech/codacy.svg" },
      { name: "Docker", src: "/icons/tech/docker.svg" },
    ],
    skills: [
      { name: "Unit & Widget Testing", concept: "check" },
      { name: "Jest", src: "/icons/tech/jest.svg" },
      { name: "React Testing Library", src: "/icons/tech/testinglibrary.svg" },
      { name: "Playwright", src: "/icons/tech/playwright.svg" },
      { name: "Codacy Static Analysis", src: "/icons/tech/codacy.svg" },
      { name: "Code Reviews", concept: "review" },
      { name: "Code Splitting", concept: "split" },
      { name: "Lazy Loading", concept: "bolt" },
      { name: "Docker", src: "/icons/tech/docker.svg" },
      { name: "AWS", src: "/icons/tech/aws.svg" },
      { name: "CI/CD Pipelines", src: "/icons/tech/githubactions.svg" },
      { name: "Git & GitHub", src: "/icons/tech/github.svg" },
    ],
    accent: "pink",
    stackRotate: -0.6,
    stackOffsetX: 0,
    stackOffsetY: 0,
  },
];

function SkillConceptIcon({ kind }: { kind: ConceptIconKind }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "w-3.5 h-3.5",
    "aria-hidden": true as const,
  };

  switch (kind) {
    case "a11y":
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="2" />
          <path d="M5 9h14M12 9v5m0 0-3 6m3-6 3 6" />
        </svg>
      );
    case "state":
      return (
        <svg {...common}>
          <circle cx="6" cy="12" r="2.5" />
          <circle cx="18" cy="6" r="2.5" />
          <circle cx="18" cy="18" r="2.5" />
          <path d="M8.3 10.8 15.7 7.2M8.3 13.2l7.4 3.6" />
        </svg>
      );
    case "blocks":
      return (
        <svg {...common}>
          <rect x="4" y="4" width="7" height="7" rx="1.5" />
          <rect x="13" y="4" width="7" height="7" rx="1.5" />
          <rect x="4" y="13" width="7" height="7" rx="1.5" />
          <rect x="13" y="13" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "cpu":
      return (
        <svg {...common}>
          <rect x="7" y="7" width="10" height="10" rx="2" />
          <path d="M10 4v3M14 4v3M10 17v3M14 17v3M4 10h3M4 14h3M17 10h3M17 14h3" />
        </svg>
      );
    case "layers":
      return (
        <svg {...common}>
          <path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z" />
          <path d="m4 12 8 4.5 8-4.5" />
          <path d="m4 16.5 8 4.5 8-4.5" />
        </svg>
      );
    case "globe":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.8 12h16.4M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17" />
        </svg>
      );
    case "webview":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="M3 9.5h18M7 7.2h.01M10 7.2h.01" />
        </svg>
      );
    case "api":
      return (
        <svg {...common}>
          <path d="M8 7 3 12l5 5M16 7l5 5-5 5M13.5 5l-3 14" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="M9 12.5 11.2 14.7 15.5 9.8" />
          <circle cx="12" cy="12" r="8.5" />
        </svg>
      );
    case "review":
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="2.5" />
          <circle cx="18" cy="18" r="2.5" />
          <path d="M6 8.5V19M18 15.5V10a4 4 0 0 0-4-4h-3" />
        </svg>
      );
    case "split":
      return (
        <svg {...common}>
          <path d="M12 20v-7m0 0-5-5m5 5 5-5M4 8h4V4M20 8h-4V4" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...common}>
          <path d="M13 2 5 13h6l-1 9 9-12h-6l0-8Z" />
        </svg>
      );
  }
}

const EXPAND_DURATION = 0.52;
const COLLAPSE_DURATION = 0.34;

function getExpandedTargetBox(): CardGeometry {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(Math.round(vw * 0.9), 660);
  const height = Math.min(Math.round(vh * 0.84), 600);
  return {
    left: Math.round((vw - width) / 2),
    top: Math.round((vh - height) / 2),
    width,
    height,
    rotation: 0,
  };
}

export default function SkillsSection() {
  const fanWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const deckCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hoverCardRefs = useRef<(HTMLElement | null)[]>([]);
  const overlayBackdropRef = useRef<HTMLDivElement>(null);
  const overlayCardRef = useRef<HTMLElement>(null);
  const activeTweenRef = useRef<gsap.core.Timeline | null>(null);
  const isClosingRef = useRef(false);

  const [expanded, setExpanded] = useState<ExpandedState | null>(null);

  // Measure the exact unrotated center, size, and cumulative rotation of card idx
  const measureCardGeometry = useCallback((idx: number): CardGeometry | null => {
    const hoverEl = hoverCardRefs.current[idx];
    const deckEl = deckCardRefs.current[idx];
    const fanEl = fanWrapRefs.current[idx];
    if (!hoverEl) return null;

    const rect = hoverEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const scale = Number(gsap.getProperty(hoverEl, "scale")) || 1;
    const width = hoverEl.offsetWidth * scale;
    const height = hoverEl.offsetHeight * scale;
    const rotation =
      (fanEl ? Number(gsap.getProperty(fanEl, "rotation")) || 0 : 0) +
      (deckEl ? Number(gsap.getProperty(deckEl, "rotation")) || 0 : 0);

    return {
      left: cx - width / 2,
      top: cy - height / 2,
      width,
      height,
      rotation,
    };
  }, []);

  const handleCardClick = useCallback(
    (idx: number) => {
      if (expanded !== null || isClosingRef.current) return;
      const origin = measureCardGeometry(idx);
      if (!origin) return;
      setExpanded({ index: idx, origin });
    },
    [expanded, measureCardGeometry]
  );

  const handleCardKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>, idx: number) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        handleCardClick(idx);
      }
    },
    [handleCardClick]
  );

  const handleClose = useCallback(() => {
    if (!expanded || isClosingRef.current) return;
    isClosingRef.current = true;

    const cardEl = overlayCardRef.current;
    const backdropEl = overlayBackdropRef.current;
    const target = measureCardGeometry(expanded.index) ?? expanded.origin;

    activeTweenRef.current?.kill();

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!cardEl || reducedMotion) {
      isClosingRef.current = false;
      setExpanded(null);
      return;
    }

    const skillChips = cardEl.querySelectorAll("[data-expanded-skill-chip]");
    const countBadge = cardEl.querySelector("[data-expanded-skill-count]");
    const closeBtn = cardEl.querySelector("[data-expanded-close-btn]");
    const overlayContent = Array.from(cardEl.children);
    const sourceCard = hoverCardRefs.current[expanded.index];

    // Drop the hovered accent ring so the collapsing card matches the resting deck card
    delete cardEl.dataset.hovered;

    // Reveal the real deck card underneath (transparent) so we can crossfade into it
    if (sourceCard) {
      sourceCard.style.visibility = "visible";
      gsap.set(sourceCard, { opacity: 0 });
    }

    const tl = gsap.timeline({
      onComplete: () => {
        if (sourceCard) gsap.set(sourceCard, { clearProps: "opacity" });
        isClosingRef.current = false;
        setExpanded(null);
      },
    });
    activeTweenRef.current = tl;

    // Fade the expanded layout out early so the shrinking shape never shows squished content
    tl.to(
      overlayContent,
      { opacity: 0, duration: 0.16, ease: "power2.in" },
      0.06
    );

    if (skillChips.length > 0) {
      tl.to(
        skillChips,
        {
          opacity: 0,
          y: 8,
          scale: 0.9,
          duration: 0.14,
          stagger: { amount: 0.06, from: "end" },
          ease: "power2.in",
        },
        0
      );
    }

    if (countBadge) {
      tl.to(countBadge, { opacity: 0, scale: 0.85, duration: 0.12, ease: "power2.in" }, 0);
    }
    if (closeBtn) {
      tl.to(closeBtn, { opacity: 0, scale: 0.75, duration: 0.12, ease: "power2.in" }, 0);
    }

    if (backdropEl) {
      tl.to(
        backdropEl,
        {
          opacity: 0,
          duration: COLLAPSE_DURATION,
          ease: "power2.inOut",
        },
        0.05
      );
    }

    tl.to(
      cardEl,
      {
        left: target.left,
        top: target.top,
        width: target.width,
        height: target.height,
        rotation: target.rotation,
        borderRadius: 22,
        duration: COLLAPSE_DURATION,
        ease: "power3.inOut",
      },
      0.05
    );

    // Seamless crossfade: overlay shell dissolves into the real deck card as it lands
    const crossfadeAt = 0.05 + COLLAPSE_DURATION * 0.6;
    const crossfadeDur = COLLAPSE_DURATION * 0.4;
    if (sourceCard) {
      tl.to(
        sourceCard,
        { opacity: 1, duration: crossfadeDur, ease: "power1.out" },
        crossfadeAt
      );
    }
    tl.to(
      cardEl,
      { opacity: 0, duration: crossfadeDur, ease: "power1.in" },
      crossfadeAt
    );
  }, [expanded, measureCardGeometry]);

  // Run linear expansion from clicked card's exact slot -> centered card, then reveal all skills
  useLayoutEffect(() => {
    if (!expanded) return;

    const cardEl = overlayCardRef.current;
    const backdropEl = overlayBackdropRef.current;
    if (!cardEl) return;

    const { origin } = expanded;
    const target = getExpandedTargetBox();
    const skillChips = cardEl.querySelectorAll("[data-expanded-skill-chip]");
    const countBadge = cardEl.querySelector("[data-expanded-skill-count]");
    const closeBtn = cardEl.querySelector("[data-expanded-close-btn]");
    const visualStage = cardEl.querySelector("[data-expanded-visual]");
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    activeTweenRef.current?.kill();

    if (reducedMotion) {
      if (backdropEl) gsap.set(backdropEl, { opacity: 1 });
      gsap.set(cardEl, {
        left: target.left,
        top: target.top,
        width: target.width,
        height: target.height,
        rotation: 0,
        borderRadius: 26,
        transformOrigin: "center center",
      });
      gsap.set(skillChips, { opacity: 1, y: 0, scale: 1 });
      if (countBadge) gsap.set(countBadge, { opacity: 1, y: 0, scale: 1 });
      if (closeBtn) gsap.set(closeBtn, { opacity: 1, scale: 1 });
      if (visualStage) gsap.set(visualStage, { scale: 1 });
      return;
    }

    if (backdropEl) gsap.set(backdropEl, { opacity: 0 });
    gsap.set(cardEl, {
      left: origin.left,
      top: origin.top,
      width: origin.width,
      height: origin.height,
      rotation: origin.rotation,
      borderRadius: 22,
      transformOrigin: "center center",
    });
    gsap.set(skillChips, { opacity: 0, y: 16, scale: 0.86 });
    if (countBadge) gsap.set(countBadge, { opacity: 0, y: 8, scale: 0.86 });
    if (closeBtn) gsap.set(closeBtn, { opacity: 0, scale: 0.7 });
    if (visualStage) gsap.set(visualStage, { scale: 0.92 });

    const tl = gsap.timeline();
    activeTweenRef.current = tl;

    if (backdropEl) {
      tl.to(
        backdropEl,
        {
          opacity: 1,
          duration: 0.34,
          ease: "power2.out",
        },
        0
      );
    }

    // Springy FLIP expansion from the clicked card's exact slot into viewport center
    tl.to(
      cardEl,
      {
        left: target.left,
        top: target.top,
        width: target.width,
        height: target.height,
        borderRadius: 26,
        duration: EXPAND_DURATION,
        ease: "back.out(1.22)",
      },
      0
    );

    // Organic elastic rotational settle as the tilted card straightens upright
    tl.to(
      cardEl,
      {
        rotation: 0,
        duration: 0.66,
        ease: "elastic.out(1, 0.56)",
      },
      0
    );

    if (visualStage) {
      tl.to(
        visualStage,
        {
          scale: 1,
          duration: 0.54,
          ease: "back.out(1.65)",
          clearProps: "transform",
        },
        0.12
      );
    }

    if (closeBtn) {
      tl.to(
        closeBtn,
        {
          opacity: 1,
          scale: 1,
          duration: 0.34,
          ease: "back.out(1.8)",
          clearProps: "transform",
        },
        0.26
      );
    }

    if (countBadge) {
      tl.to(
        countBadge,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.36,
          ease: "back.out(1.6)",
          clearProps: "transform",
        },
        0.28
      );
    }

    // Staggered spring wave reveal of all skill icons & names
    if (skillChips.length > 0) {
      tl.to(
        skillChips,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.4,
          stagger: 0.022,
          ease: "back.out(1.55)",
          clearProps: "transform",
        },
        0.3
      );
    }

    return () => {
      tl.kill();
    };
  }, [expanded]);

  // Lock background scroll & bind Escape + resize centering while expanded
  useEffect(() => {
    if (!expanded) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClose();
      }
    };

    const onResize = () => {
      const cardEl = overlayCardRef.current;
      if (!cardEl || isClosingRef.current) return;
      const target = getExpandedTargetBox();
      gsap.set(cardEl, {
        left: target.left,
        top: target.top,
        width: target.width,
        height: target.height,
      });
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [expanded, handleClose]);

  const expandedSlot =
    expanded !== null ? SKILL_DECK_SLOTS[expanded.index] : null;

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

      {/* Section Heading (Starts centered above Card 1, then stretches left & springs to rail when Card 2 arrives) */}
      <div
        data-skills-heading-rail
        className="pointer-events-none absolute top-0 inset-x-0 z-30 w-full max-w-7xl mx-auto px-6 sm:px-10 pt-22 sm:pt-24"
      >
        <h2
          id="skills-deck-heading"
          data-skills-heading
          className="pointer-events-auto inline-block font-display font-normal text-4xl sm:text-5xl md:text-6xl tracking-[0.02em] leading-none text-foreground origin-left will-change-transform"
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
          {SKILL_DECK_SLOTS.map((slot, idx) => {
            const isSourceHidden = expanded?.index === idx;
            const extraCount = Math.max(
              0,
              slot.skills.length - slot.techIcons.length
            );
            return (
              <div
                key={slot.id}
                ref={(el) => {
                  fanWrapRefs.current[idx] = el;
                }}
                data-skills-fan-wrap
                data-card-index={idx}
                style={{ zIndex: idx + 1 }}
                className="absolute inset-0 will-change-transform"
              >
                <div
                  ref={(el) => {
                    deckCardRefs.current[idx] = el;
                  }}
                  data-skills-deck-card
                  data-card-index={idx}
                  data-stack-rotate={slot.stackRotate}
                  data-stack-x={slot.stackOffsetX}
                  data-stack-y={slot.stackOffsetY}
                  className="w-full h-full will-change-transform"
                >
                  <article
                    ref={(el) => {
                      hoverCardRefs.current[idx] = el;
                    }}
                    data-skills-hover-card
                    data-card-index={idx}
                    role="button"
                    tabIndex={0}
                    aria-label={`${slot.title} — click to expand`}
                    aria-expanded={isSourceHidden}
                    onClick={() => handleCardClick(idx)}
                    onKeyDown={(e) => handleCardKeyDown(e, idx)}
                    style={
                      {
                        "--card-accent": ACCENT_VAR[slot.accent],
                        visibility: isSourceHidden ? "hidden" : "visible",
                      } as CSSProperties
                    }
                    className="skills-deck-card w-full h-full rounded-[22px] border p-3.5 flex flex-col justify-between select-none cursor-pointer outline-none will-change-transform"
                  >
                    {/* Top Pastel-Tinted Visual Preview Stage with Bespoke Inline SVG */}
                    <div className="skills-deck-stage w-full flex-[1.55] rounded-[14px] p-2 flex items-center justify-center overflow-hidden">
                      <SkillCardVisual id={slot.id} />
                    </div>

                    {/* Bottom White Footer (eyebrow, category name, first 5 tech SVG badges + count) */}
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
                        <div className="flex items-center -space-x-1.5 shrink-0">
                          {slot.techIcons.map((tech) => (
                            <span
                              key={tech.name}
                              title={tech.name}
                              className="skills-tech-chip inline-flex items-center justify-center w-6 h-6 rounded-full border ring-2 ring-card p-1"
                            >
                              <img
                                src={tech.src}
                                alt={tech.name}
                                className="w-full h-full object-contain"
                                loading="lazy"
                                draggable={false}
                              />
                            </span>
                          ))}
                        </div>
                        {extraCount > 0 && (
                          <span className="font-body text-[11px] font-semibold text-muted leading-none truncate">
                            +{extraCount} more
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Expanded Skill Card Overlay Portal (Linear FLIP Expansion + All Skill Icons & Names) */}
      {expandedSlot &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${expandedSlot.title} skills`}
            className="fixed inset-0 z-50"
          >
            {/* Backdrop Veil (click outside to collapse back into deck) */}
            <div
              ref={overlayBackdropRef}
              onClick={handleClose}
              className="skills-expand-backdrop absolute inset-0 cursor-pointer"
            />

            {/* Expanded Card: Same Collector Visual + Full Skill Icons & Names Roster */}
            <article
              ref={overlayCardRef}
              data-skills-expanded-card
              data-hovered="true"
              style={
                {
                  "--card-accent": ACCENT_VAR[expandedSlot.accent],
                } as CSSProperties
              }
              className="skills-deck-card fixed rounded-[26px] border p-5 sm:p-6 flex flex-col select-none overflow-hidden will-change-transform"
            >
              {/* Subtle Close Button */}
              <button
                type="button"
                data-expanded-close-btn
                onClick={handleClose}
                aria-label="Close expanded skill card"
                className="skills-expand-close absolute top-4 right-4 z-10 w-8 h-8 rounded-full border inline-flex items-center justify-center cursor-pointer focus-visible:outline-none will-change-transform"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="w-3.5 h-3.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M4 4l8 8M12 4l-8 8" />
                </svg>
              </button>

              {/* Top Pastel-Tinted Visual Preview Stage with Same Inline SVG */}
              <div className="skills-deck-stage w-full h-[155px] sm:h-[175px] shrink-0 rounded-[18px] p-3 flex items-center justify-center overflow-hidden">
                <div
                  data-expanded-visual
                  className="w-full h-full flex items-center justify-center will-change-transform"
                >
                  <SkillCardVisual id={expandedSlot.id} />
                </div>
              </div>

              {/* Category Title Row */}
              <div className="flex items-end justify-between gap-3 pt-4 pb-3.5 px-1 border-b border-card-border/70 shrink-0">
                <div>
                  <p className="skills-deck-eyebrow font-body text-[11px] font-bold uppercase tracking-[0.12em] leading-none">
                    {expandedSlot.eyebrow}
                  </p>
                  <h3 className="font-rubik font-bold text-2xl sm:text-[1.75rem] tracking-[-0.025em] leading-tight text-foreground mt-1.5">
                    {expandedSlot.title}
                  </h3>
                </div>
                <span
                  data-expanded-skill-count
                  className="skills-expanded-count font-body shrink-0 inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold tabular-nums leading-none"
                >
                  {expandedSlot.skills.length} Skills
                </span>
              </div>

              {/* Full Revealed Skills Grid: Every Skill Icon + Name */}
              <div className="flex-1 min-h-0 overflow-y-auto pt-4 px-1 pb-1">
                <ul className="flex flex-wrap gap-2 sm:gap-2.5">
                  {expandedSlot.skills.map((skill) => (
                    <li
                      key={skill.name}
                      data-expanded-skill-chip
                      className="skills-expanded-item inline-flex items-center gap-2 rounded-xl border px-2.5 py-1.5 will-change-transform"
                    >
                      <span className="skills-expanded-item-icon inline-flex items-center justify-center w-6 h-6 rounded-lg border p-1 shrink-0">
                        {skill.src ? (
                          <img
                            src={skill.src}
                            alt=""
                            aria-hidden="true"
                            className="w-full h-full object-contain"
                            draggable={false}
                          />
                        ) : skill.concept ? (
                          <SkillConceptIcon kind={skill.concept} />
                        ) : null}
                      </span>
                      <span className="font-rubik text-[12.5px] sm:text-[13px] font-semibold tracking-[-0.01em] text-foreground leading-none whitespace-nowrap">
                        {skill.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </div>,
          document.body
        )}
    </section>
  );
}
