import AboutMotionWrapper from "../wrappers/AboutMotionWrapper";

const ABOUT_WORDS = [
  { text: "About", isAccent: false },
  { text: "Me", isAccent: true },
] as const;

interface DescriptionSegment {
  text: string;
  accent?: boolean;
}

const ABOUT_DESCRIPTION_SEGMENTS: readonly DescriptionSegment[] = [
  { text: "I'm a " },
  { text: "Full-Stack Web & Mobile Engineer", accent: true },
  {
    text: " building end-to-end applications with Flutter, React, Next.js, TypeScript, Node.js, and NestJS. From REST API architecture and PostgreSQL row-level security to automated testing and ",
  },
  { text: "25% lower main-thread latency", accent: true },
  {
    text: ", I craft fast, reliable software—currently focused on full-stack web and AI-integrated products.",
  },
];

// Split into word tokens while flagging the hero "25%" landing slot
const DESCRIPTION_WORDS = ABOUT_DESCRIPTION_SEGMENTS.flatMap((seg) =>
  seg.text
    .split(" ")
    .filter((w) => w.length > 0)
    .map((word) => ({
      word,
      accent: Boolean(seg.accent),
      isMetricTarget: word === "25%",
    }))
);

// Precision dial stops arranged radially every 20deg around the wide wheel (25% at 0deg / 12 o'clock)
const DIAL_STOPS = [
  { angle: -80, label: "8%", isHero: false },
  { angle: -60, label: "14%", isHero: false },
  { angle: -40, label: "19%", isHero: false },
  { angle: -20, label: "21%", isHero: false },
  { angle: 0, label: "25%", isHero: true },
  { angle: 20, label: "34%", isHero: false },
  { angle: 40, label: "46%", isHero: false },
  { angle: 60, label: "62%", isHero: false },
  { angle: 80, label: "78%", isHero: false },
  { angle: 100, label: "91%", isHero: false },
] as const;

// Radial subdivision ticks: 1 major tick under each number + 4 minor ticks between pairs
const DIAL_TICKS = Array.from({ length: 56 }, (_, idx) => {
  const angle = -100 + idx * 4;
  const isMajor = idx % 5 === 0;
  return { angle, isMajor };
});

const DIAL_CX = 600;
const DIAL_CY = 625;
const DIAL_OUTER_R = 595;
const DIAL_NUM_R = 516;
const DIAL_TICK_OUTER_R = 460;

export default function About() {
  return (
    <AboutMotionWrapper>
    <section
      id="about"
      data-about-section
      aria-labelledby="about-heading"
      className="relative h-screen w-full bg-transparent text-foreground overflow-hidden"
    >
      {/* Invisible Top-Left Docking Target (aligned to the exact same rail as Work Experience) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 w-full max-w-7xl mx-auto px-6 sm:px-10 pt-22 sm:pt-24 opacity-0"
      >
        <span
          data-about-title-target
          className="inline-flex items-baseline gap-x-[0.28em] font-display font-normal text-4xl sm:text-5xl md:text-6xl tracking-[0.02em] leading-none"
        >
          <span>About</span>
          <span>Me</span>
        </span>
      </div>

      {/* Centered "About" Stage -> glides to top-left & reveals orange "Me" */}
      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6 select-none">
        <div
          data-about-title-stage
          className="will-change-transform flex items-center justify-center"
        >
          <h2
            id="about-heading"
            aria-label="About Me"
            className="font-display font-normal text-[clamp(3.75rem,12.5vw,12rem)] tracking-[0.02em] leading-none text-foreground flex flex-wrap items-baseline justify-center gap-x-[0.28em]"
          >
            {ABOUT_WORDS.map(({ text, isAccent }) => (
              <span
                key={text}
                aria-hidden="true"
                data-about-word={isAccent ? "me" : "about"}
                className={`inline-flex items-baseline ${
                  isAccent ? "text-orange" : "text-foreground"
                }`}
              >
                {Array.from(text).map((char, idx) => (
                  <span
                    key={`${text}-${idx}`}
                    {...(isAccent
                      ? { "data-about-me-letter": "" }
                      : { "data-about-letter": "" })}
                    className="inline-block will-change-transform"
                  >
                    {char}
                  </span>
                ))}
              </span>
            ))}
          </h2>
        </div>
      </div>

      {/* Precision Semicircular Scroll Dial (spans our max-w-7xl page container with padding) */}
      <div
        aria-hidden="true"
        data-about-dial-stage
        className="pointer-events-none absolute inset-x-0 bottom-0 z-15 w-full max-w-7xl mx-auto px-6 sm:px-10 flex items-end justify-center select-none will-change-transform"
      >
        <svg
          viewBox="0 0 1200 440"
          className="w-full h-auto overflow-visible"
        >
          <defs>
            {/* Tangential motion blur for the spinning dial wheel */}
            <filter
              id="about-motion-blur-dial"
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur
                data-about-dial-blur-node
                in="SourceGraphic"
                stdDeviation="0 0"
              />
            </filter>

            {/* 2D directional motion blur for the flying 25% handoff */}
            <filter
              id="about-motion-blur-flyer"
              x="-30%"
              y="-30%"
              width="160%"
              height="160%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur
                data-about-flyer-blur-node
                in="SourceGraphic"
                stdDeviation="0 0"
              />
            </filter>
          </defs>

          {/* Fixed Outer Precision Hairline Arc */}
          <circle
            cx={DIAL_CX}
            cy={DIAL_CY}
            r={DIAL_OUTER_R}
            fill="none"
            stroke="var(--color-timeline-line)"
            strokeWidth="1.25"
          />

          {/* Centered Origin Group so rotation pivots strictly around (0, 0) */}
          <g transform={`translate(${DIAL_CX}, ${DIAL_CY})`}>
            <g data-about-dial-wheel>
              {/* Radial Subdivision Tick Marks */}
              {DIAL_TICKS.map(({ angle, isMajor }) => (
                <line
                  key={angle}
                  x1={0}
                  y1={-DIAL_TICK_OUTER_R}
                  x2={0}
                  y2={-(DIAL_TICK_OUTER_R - (isMajor ? 22 : 12))}
                  stroke={
                    isMajor
                      ? "color-mix(in srgb, var(--color-foreground) 58%, transparent)"
                      : "color-mix(in srgb, var(--color-timeline-tick) 82%, transparent)"
                  }
                  strokeWidth={isMajor ? 1.6 : 1}
                  strokeLinecap="round"
                  transform={`rotate(${angle})`}
                />
              ))}

              {/* Dial Numbers Around the Arc */}
              {DIAL_STOPS.map(({ angle, label, isHero }) => (
                <g key={label} transform={`rotate(${angle})`}>
                  <text
                    x={0}
                    y={-DIAL_NUM_R}
                    textAnchor="middle"
                    dominantBaseline="central"
                    data-dial-25={isHero ? "true" : undefined}
                    className="font-body font-bold"
                    fontSize="56"
                    letterSpacing="-0.03em"
                    fill="var(--color-foreground)"
                  >
                    {label}
                  </text>
                </g>
              ))}
            </g>
          </g>

          {/* Fixed Top Orange Triangle Pointer at 12 o'clock */}
          <polygon
            points={`${DIAL_CX - 8},${DIAL_CY - DIAL_OUTER_R + 9} ${DIAL_CX + 8},${DIAL_CY - DIAL_OUTER_R + 9} ${DIAL_CX},${DIAL_CY - DIAL_OUTER_R + 22}`}
            fill="var(--color-orange)"
          />

          {/* Fixed Vertical Orange Index Needle Below Tick Ring at 12 o'clock */}
          <line
            x1={DIAL_CX}
            y1={DIAL_CY - (DIAL_TICK_OUTER_R - 30)}
            x2={DIAL_CX}
            y2={DIAL_CY - (DIAL_TICK_OUTER_R - 78)}
            stroke="var(--color-orange)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Detaching "25%" Flyer (travels from dial 12 o'clock straight into description slot) */}
      <span
        aria-hidden="true"
        data-about-25-flyer
        className="pointer-events-none absolute top-0 left-0 z-30 font-body text-[clamp(1.35rem,2.6vw,2.25rem)] font-bold leading-none tracking-[-0.015em] text-orange whitespace-nowrap opacity-0 select-none will-change-transform"
      >
        25%
      </span>

      {/* Large Editorial About Me Description (centered in the middle of the screen) */}
      <div className="relative z-10 h-full w-full max-w-7xl mx-auto px-6 sm:px-10 pt-20 pb-12 flex items-center justify-center text-center">
        <div
          data-about-description
          className="w-full mx-auto will-change-transform"
        >
          <p className="font-body text-[clamp(1.35rem,2.6vw,2.25rem)] font-semibold leading-[1.48] tracking-[-0.015em] text-foreground">
            {DESCRIPTION_WORDS.map(({ word, accent, isMetricTarget }, idx) => {
              const nextWord = DESCRIPTION_WORDS[idx + 1]?.word ?? "";
              const attachNext = /^[,.;:!?]/.test(nextWord);
              return (
                <span
                  key={`${word}-${idx}`}
                  {...(isMetricTarget
                    ? { "data-about-25-target": "" }
                    : { "data-about-desc-word": "" })}
                  className={`inline-block will-change-[opacity] ${
                    attachNext ? "mr-0" : "mr-[0.28em]"
                  } ${accent ? "text-orange font-bold" : "text-foreground"}`}
                >
                  {word}
                </span>
              );
            })}
          </p>
        </div>
      </div>
    </section>
    </AboutMotionWrapper>
  );
}
