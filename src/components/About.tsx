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

// Split into word tokens while preserving accent styling per word
const DESCRIPTION_WORDS = ABOUT_DESCRIPTION_SEGMENTS.flatMap((seg) =>
  seg.text
    .split(" ")
    .filter((w) => w.length > 0)
    .map((word) => ({ word, accent: Boolean(seg.accent) }))
);

export default function About() {
  return (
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

      {/* Centered "About Me" Stage (glides cleanly to the top-left target on scroll) */}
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

      {/* Large Editorial About Me Description (centered in the middle of the screen) */}
      <div className="relative z-10 h-full w-full max-w-7xl mx-auto px-6 sm:px-10 pt-20 pb-12 flex items-center justify-center text-center">
        <div
          data-about-description
          className="w-full mx-auto will-change-transform"
        >
          <p className="font-body text-[clamp(1.35rem,2.6vw,2.25rem)] font-semibold leading-[1.48] tracking-[-0.015em] text-foreground">
            {DESCRIPTION_WORDS.map(({ word, accent }, idx) => {
              const nextWord = DESCRIPTION_WORDS[idx + 1]?.word ?? "";
              const attachNext = /^[,.;:!?]/.test(nextWord);
              return (
                <span
                  key={`${word}-${idx}`}
                  data-about-desc-word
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
  );
}
