export type SkillVisualId =
  | "core-tech-stack"
  | "frontend-web"
  | "mobile-state"
  | "backend-dbs"
  | "quality-cloud";

const ACCENT = "var(--card-accent)";
const ACCENT_MID =
  "color-mix(in srgb, var(--card-accent) 42%, var(--color-card))";
const ACCENT_SOFT =
  "color-mix(in srgb, var(--card-accent) 22%, var(--color-card))";
const NEUTRAL =
  "color-mix(in srgb, var(--color-foreground) 16%, transparent)";
const NEUTRAL_STRONG =
  "color-mix(in srgb, var(--color-foreground) 28%, transparent)";

/**
 * Hand-crafted inline geometric SVG visuals for each of the 5 Skills collector cards.
 * Uses CSS variables (--card-accent, --color-foreground, --color-card) so every graphic
 * stays crisp at any DPI, matches the card's palette automatically, and never breaks offline.
 */
export function SkillCardVisual({ id }: { id: SkillVisualId }) {
  switch (id) {
    /* 01 · Core Tech Stack — Stacked full-stack layer tracks + vertical sync line */
    case "core-tech-stack":
      return (
        <svg
          viewBox="0 0 220 164"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Vertical sync playhead */}
          <line
            x1="112"
            y1="20"
            x2="112"
            y2="144"
            stroke={ACCENT}
            strokeWidth="1.75"
            strokeDasharray="3.5 4.5"
            strokeLinecap="round"
            opacity="0.72"
          />

          {/* Track 1: Web */}
          <rect x="74" y="28" width="96" height="14" rx="7" fill={NEUTRAL} />

          {/* Track 2: Mobile */}
          <rect x="36" y="52" width="44" height="14" rx="7" fill={NEUTRAL} />
          <rect x="88" y="52" width="90" height="14" rx="7" fill={ACCENT} />

          {/* Track 3: TypeScript */}
          <rect x="66" y="76" width="84" height="14" rx="7" fill={NEUTRAL} />

          {/* Track 4: Backend / API */}
          <rect x="78" y="100" width="96" height="14" rx="7" fill={ACCENT_MID} />

          {/* Track 5: Databases */}
          <rect x="54" y="124" width="76" height="14" rx="7" fill={NEUTRAL} />
          <circle cx="112" cy="59" r="3.5" fill="var(--color-card)" />
        </svg>
      );

    /* 02 · Frontend & Web — Modular UI component bento & motion curve */
    case "frontend-web":
      return (
        <svg
          viewBox="0 0 220 164"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Minimal window frame */}
          <rect
            x="28"
            y="24"
            width="164"
            height="116"
            rx="14"
            fill="var(--color-card)"
            opacity="0.78"
          />
          {/* Window top dots */}
          <circle cx="44" cy="38" r="3" fill={ACCENT} />
          <circle cx="54" cy="38" r="3" fill={ACCENT_MID} />
          <circle cx="64" cy="38" r="3" fill={NEUTRAL_STRONG} />
          <rect x="128" y="35" width="48" height="6" rx="3" fill={NEUTRAL} />

          {/* Bento UI blocks */}
          <rect x="40" y="54" width="78" height="44" rx="9" fill={ACCENT} />
          <path
            d="M 52 84 C 66 84, 68 64, 84 68 C 96 71, 98 62, 108 62"
            fill="none"
            stroke="var(--color-card)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="108" cy="62" r="3.5" fill="var(--color-card)" />

          <rect x="126" y="54" width="54" height="20" rx="7" fill={ACCENT_SOFT} />
          <rect x="126" y="80" width="54" height="18" rx="7" fill={NEUTRAL} />

          {/* Bottom interactive component pills */}
          <rect x="40" y="106" width="46" height="20" rx="7" fill={NEUTRAL} />
          <rect x="92" y="106" width="44" height="20" rx="7" fill={ACCENT_MID} />
          <rect x="142" y="106" width="38" height="20" rx="7" fill={NEUTRAL} />
        </svg>
      );

    /* 03 · Mobile & State — Concentric radial rings (isolates / reactive state) */
    case "mobile-state":
      return (
        <svg
          viewBox="0 0 220 164"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Base circular tracks */}
          <circle
            cx="110"
            cy="82"
            r="52"
            fill="none"
            stroke={NEUTRAL}
            strokeWidth="10"
          />
          <circle
            cx="110"
            cy="82"
            r="36"
            fill="none"
            stroke={NEUTRAL}
            strokeWidth="10"
          />
          <circle
            cx="110"
            cy="82"
            r="20"
            fill="none"
            stroke={NEUTRAL}
            strokeWidth="10"
          />

          {/* Outer primary accent arc (~72%) */}
          <circle
            cx="110"
            cy="82"
            r="52"
            fill="none"
            stroke={ACCENT}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray="232 327"
            transform="rotate(-90 110 82)"
          />

          {/* Middle reactive state arc (~58%) */}
          <circle
            cx="110"
            cy="82"
            r="36"
            fill="none"
            stroke={ACCENT_MID}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray="132 226"
            transform="rotate(-40 110 82)"
          />

          {/* Inner isolate arc (~48%) */}
          <circle
            cx="110"
            cy="82"
            r="20"
            fill="none"
            stroke={NEUTRAL_STRONG}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray="62 126"
            transform="rotate(20 110 82)"
          />
        </svg>
      );

    /* 04 · Backend & DBs — API pipeline rows & connected schema nodes */
    case "backend-dbs":
      return (
        <svg
          viewBox="0 0 220 164"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Vertical bus connector */}
          <line
            x1="54"
            y1="42"
            x2="54"
            y2="122"
            stroke={NEUTRAL_STRONG}
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Row 1: Active REST / NestJS endpoint */}
          <rect
            x="38"
            y="28"
            width="144"
            height="28"
            rx="10"
            fill="var(--color-card)"
            opacity="0.88"
          />
          <circle cx="54" cy="42" r="5.5" fill={ACCENT} />
          <rect x="70" y="38" width="62" height="8" rx="4" fill={ACCENT} />
          <rect x="140" y="38" width="28" height="8" rx="4" fill={ACCENT_SOFT} />

          {/* Row 2: PostgreSQL + RLS */}
          <rect
            x="38"
            y="68"
            width="144"
            height="28"
            rx="10"
            fill="var(--color-card)"
            opacity="0.72"
          />
          <circle cx="54" cy="82" r="5.5" fill={ACCENT_MID} />
          <rect x="70" y="78" width="84" height="8" rx="4" fill={NEUTRAL_STRONG} />

          {/* Row 3: Auth / Realtime Sync */}
          <rect
            x="38"
            y="108"
            width="144"
            height="28"
            rx="10"
            fill="var(--color-card)"
            opacity="0.72"
          />
          <circle cx="54" cy="122" r="5.5" fill={NEUTRAL_STRONG} />
          <rect x="70" y="118" width="52" height="8" rx="4" fill={NEUTRAL} />
          <rect x="130" y="118" width="38" height="8" rx="4" fill={ACCENT_MID} />
        </svg>
      );

    /* 05 · Quality & Cloud — Vertical telemetry bars + CI/CD trend line */
    case "quality-cloud":
      return (
        <svg
          viewBox="0 0 220 164"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* 7 vertical bars (matching the crisp rhythm of the Bar chart reference card) */}
          <rect x="34" y="74" width="16" height="62" rx="5" fill={NEUTRAL} />
          <rect x="58" y="96" width="16" height="40" rx="5" fill={NEUTRAL} />
          <rect x="82" y="52" width="16" height="84" rx="5" fill={NEUTRAL} />
          <rect x="106" y="84" width="16" height="52" rx="5" fill={NEUTRAL} />
          <rect x="130" y="60" width="16" height="76" rx="5" fill={ACCENT_MID} />
          <rect x="154" y="38" width="16" height="98" rx="5" fill={ACCENT} />
          <rect x="178" y="70" width="16" height="66" rx="5" fill={NEUTRAL} />

          {/* Subtle rising pass-rate sparkline across the top */}
          <path
            d="M 42 58 L 66 64 L 90 42 L 114 54 L 138 36 L 162 24 L 186 30"
            fill="none"
            stroke={ACCENT}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="162" cy="24" r="4.5" fill={ACCENT} />
          <circle cx="162" cy="24" r="2" fill="var(--color-card)" />
        </svg>
      );
  }
}
