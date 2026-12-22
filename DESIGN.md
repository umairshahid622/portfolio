---
name: Umair Shahid Portfolio
description: Nocturnal skate-shop deck wall on coarse black grip tape with electric dayglo-lime, screaming-aqua, and hot-pink silkscreen accents.
world: "pop-culture-shelf-skate-deck-wall"
colors:
  primary: "#d6ff00"
  secondary: "#00e5c7"
  tertiary: "#ff2a85"
  bone-white: "#f4f1e8"
  maple-veneer: "#d6b68a"
  griptape-black: "#0c0c0e"
  shop-slate: "#141517"
  card-slate: "#121315"
  deck-ebony: "#0d0e10"
  deep-recess: "#070709"
  chalk-ash: "#a6a399"
  ink-black: "#0b0c0d"
  pill-graphite: "#1a1c1f"
  rail-steel: "#9ca2a8"
typography:
  display:
    fontFamily: "Finger Paint, Barlow Condensed, sans-serif"
    fontSize: "clamp(72px, 8.5vw, 130px)"
    fontWeight: 400
    lineHeight: 0.9
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Finger Paint, Barlow Condensed, sans-serif"
    fontSize: "clamp(2.25rem, 4.5vw, 3.75rem)"
    fontWeight: 400
    lineHeight: 0.95
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Barlow Condensed, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "0.025em"
  body:
    fontFamily: "Barlow, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: "0em"
  label:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.14em"
rounded:
  xs: "4px"
  sm: "6px"
  md: "12px"
  lg: "16px"
  deck-back: "44px"
  deck-front: "104px"
  full: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
  section: "96px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.ink-black}"
    typography: "{typography.title}"
    rounded: "{rounded.full}"
    padding: "14px 36px"
  button-primary-hover:
    backgroundColor: "{colors.ink-black}"
    textColor: "{colors.primary}"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.ink-black}"
    typography: "{typography.title}"
    rounded: "{rounded.full}"
    padding: "10px 24px"
  button-outline:
    backgroundColor: "{colors.shop-slate}"
    textColor: "{colors.secondary}"
    typography: "{typography.title}"
    rounded: "{rounded.full}"
    padding: "10px 24px"
  button-outline-hover:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.shop-slate}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.bone-white}"
    rounded: "{rounded.full}"
    padding: "10px 24px"
  button-icon:
    backgroundColor: "{colors.shop-slate}"
    textColor: "{colors.secondary}"
    rounded: "{rounded.full}"
    width: "40px"
    height: "40px"
  card-surface:
    backgroundColor: "{colors.card-slate}"
    textColor: "{colors.bone-white}"
    rounded: "{rounded.lg}"
    padding: "28px"
  deck-front:
    backgroundColor: "{colors.deck-ebony}"
    textColor: "{colors.bone-white}"
    rounded: "{rounded.deck-front}"
    height: "550px"
  deck-back:
    backgroundColor: "{colors.deck-ebony}"
    textColor: "{colors.bone-white}"
    rounded: "{rounded.deck-back}"
    padding: "24px"
    height: "550px"
  metric-sticker:
    backgroundColor: "{colors.shop-slate}"
    textColor: "{colors.tertiary}"
    typography: "{typography.title}"
    rounded: "{rounded.sm}"
    padding: "4px 10px"
  chip-tech:
    backgroundColor: "{colors.pill-graphite}"
    textColor: "{colors.bone-white}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "4px 10px"
  input-field:
    backgroundColor: "{colors.deep-recess}"
    textColor: "{colors.bone-white}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "14px 16px"
  nav-bar:
    backgroundColor: "{colors.deep-recess}"
    textColor: "{colors.bone-white}"
    height: "64px"
    padding: "0 20px"
---

# Design System: Umair Shahid Portfolio

## Overview

**Creative North Star: "The Nocturnal Grip-Tape Deck Wall"**

This portfolio translates the skate-shop deck-wall world (`pop-culture-shelf-skate-deck-wall`) onto a dark, tactile grip-tape ground to honor Umair Shahid's binding dark-mode identity while completely replacing generic midnight-plum and frosted-glass developer templates. Coarse matte black grip tape (`#0c0c0e`) and smoked shop-slate plaques (`#141517`, `#121315`) hold the visual weight of a physical wall rack, while three high-voltage silkscreen spot inks—Dayglo Lime (`#d6ff00`), Screaming Aqua (`#00e5c7`), and Hot Pink (`#ff2a85`)—act as stamped screenprint highlights, optical portal halos, and deck-ply accents rather than diffuse ambient gradients.

Motion and 3D engineering are integral to the material system rather than decorative afterthoughts. A split grip-tape shutter (`CurtainLoader`) parts into a measured first viewport anchored by a punched circular optical portal (`HeroOverviewPortal`), tilted metric stickers, and four rising die-cut skateboard deck noses resting against a brushed-steel mounting bar. Scrolling expands the portal into a continuous Three.js/WebGL triangle-and-point particle field (`CharacterPointsCanvas`) that morphs between `ABOUT ME`, `SKILLS </>`, `Work Experience`, and `Let's Get In Touch` across pinned scroll stages—culminating in 3D Y-axis flippable project decks, a horizontal skill rail, a stacked work-experience deck, and a checker-crowned EmailJS message board.

Every interaction balances tactile physicality with performance and accessibility: all four font families are self-hosted WOFF2, scroll-driven timelines synchronize through Lenis and a single damped WebGL bridge (`lambda = 10`), and every animated layer degrades cleanly under `prefers-reduced-motion`.

**Key Characteristics:**
- Continuous coarse matte grip-tape black wall ground (`#0c0c0e` + tiled `440px × 360px` grit plate across `ParticleExperienceWrapper`) with deep vignette contrast and silkscreen `.halftone-corner` dot-screen accents.
- Electric three-spot silkscreen palette (Dayglo Lime `#d6ff00`, Screaming Aqua `#00e5c7`, Hot Pink `#ff2a85`) paired with Bone White (`#f4f1e8`) ink and Natural Maple Veneer (`#d6b68a`) deck rims.
- Dry-brush filtered display lettering (`Finger Paint` + `#hero-dry-brush`) paired with italic condensed athletic headings (`Barlow Condensed`), clean grotesk copy (`Barlow`), and tabular technical metadata (`JetBrains Mono`).
- Brushed-steel horizontal wall mounting rails, weathered vinyl telemetry stickers (`#sticker-grunge` + `/assets/plates/sticker-latency.png`), and repeating skate-shop checker strips framing sections instead of hairline dividers.
- Choreographed GSAP ScrollTrigger + Three.js WebGL particle morphing + `1200px`-perspective 3D deck flips, authored SVG icon masks (`AppIcon`), and full `prefers-reduced-motion` support.

## Colors

A dark nocturnal skate-shop palette built on matte charcoal and grip-tape neutrals, energized by three high-saturation silkscreen spot inks and warm bone-white ink for crisp legibility.

### Primary
- **Dayglo Lime** (`#d6ff00`, `--color-primary`): Active spot ink reserved for primary pill CTAs (`CONTACT ME`, `RESUME`, `SEND MESSAGE`, `LIVE DEMO`), active navigation highlights, selection highlights, primary card top edge bars, and the secondary WebGL particle mesh (`ME`, `</>`, `Experience`, `Touch`). Always paired with **Ink Black** (`#0b0c0d`) foreground text for high contrast.

### Secondary
- **Screaming Aqua** (`#00e5c7`, `--color-secondary`): Optical inner portal glow, offset drop-shadow ink behind the brush display nameplate, outlined secondary pill labels (`DOWNLOAD RESUME`), desktop navigation hover state, input focus perimeter trace, and secondary card accents. Paired with **Ink Black** (`#0b0c0d`) when used as a solid button fill.

### Tertiary
- **Hot Pink** (`#ff2a85`, `--color-tertiary`): Outer optical portal ring and expanding aperture stroke, signature skate-shop checker dividers (`14px`), hero metric sticker figures (`60FPS`, `-25%`), active navigation spiral lasso stroke (`TextSpiralWrap`), focus rings on buttons, and form validation error states.

### Neutral
- **Bone White** (`#f4f1e8`, `--color-foreground` / `--color-accent`): Primary display, heading, and body ink, sticker borders (`78%` opacity), outlined button strokes (`85%` opacity), and the primary WebGL particle mesh (`ABOUT`, `SKILLS`, `Work`, `Let's Get In`).
- **Natural Maple Veneer** (`#d6b68a`, `--color-maple`): Skateboard ply rim framing the front face of interactive project decks (`2px` border at `80%` opacity).
- **Warm Chalk Ash** (`#a6a399`, `--color-text-muted`): Accessible muted body copy, location readouts, footer credits, and helper captions on dark surfaces.
- **Grip-Tape Black** (`#0c0c0e`, `--color-background`): Primary wall background, curtain shutter panels, and checker-strip base.
- **Shop Slate** (`#141517`, `--color-surface`): Elevated credential plaques, outline button interior, and technology chip backgrounds inside project decks.
- **Card Slate** (`#121315`): Solid dark surface for `AppCard`, contact rail links, and the EmailJS message board.
- **Deck Ebony** (`#0d0e10`): Front and back body fill of the 3D flippable project decks.
- **Deep Wall Recess** (`#070709`, `--color-surface-dark`): Scrollbar track, checker-strip borders, and recessed input fills (`60%` opacity).
- **Ink Black** (`#0b0c0d`, `--color-primary-contrast` / `--color-secondary-contrast`): High-contrast dark ink set directly on top of Dayglo Lime, Screaming Aqua, and Bone White pills.
- **Pill Graphite** (`#1a1c1f`): Default fill for technology stack pills (`AppCardPill`) inside Skills and Work Experience cards.
- **Brushed Rail Steel** (`#9ca2a8` highlight stop across `#111214`–`#d8dde0` metallic gradient): Horizontal steel wall-mounting bars holding decks in both Hero and Projects.

### Named Rules

**The Dark-Ground Ink Rule.** The page ground never leaves nocturnal dark charcoal (`#0c0c0e`–`#070709`). High-chroma accents (`#d6ff00`, `#00e5c7`, `#ff2a85`) behave like silkscreen spot inks—concentrated on CTAs, deck graphics, portal rings, and `3px` card edge bars—never washed across full-screen backgrounds.

**The High-Contrast Fill Rule.** Solid Dayglo Lime (`#d6ff00`), Screaming Aqua (`#00e5c7`), and Bone White (`#f4f1e8`) surfaces must always carry Ink Black (`#0b0c0d`) text and icons; never stack neon ink on neon ink or white text on Dayglo Lime.

## Typography

**Display Font:** `Finger Paint` (fallback: `Barlow Condensed, sans-serif`) — self-hosted `/fonts/finger-paint-400-latin.woff2` (weight `400`).
**Heading Font:** `Barlow Condensed` (fallback: `sans-serif`) — self-hosted `/fonts/barlow-condensed-{400,700}-{latin,latin-ext}.woff2` (weights `400`, `700`).
**Body Font:** `Barlow` (fallback: `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`) — self-hosted `/fonts/barlow-{400,700}-{latin,latin-ext}.woff2` (weights `400`, `700`).
**Label / Mono Font:** `JetBrains Mono` (fallback: `ui-monospace, SFMono-Regular, Menlo, monospace`) — self-hosted variable `/fonts/jetbrains-mono-{latin,latin-ext}.woff2` (weights `400–700`, `font-variant-numeric: tabular-nums`).

**Character:** Raw hand-painted skate-poster display energy anchored by fast, italic condensed athletic headers and disciplined technical monospace readouts.

### Hierarchy
- **Display** (`Finger Paint`, `400`, `clamp(72px, 8.5vw, 130px)` desktop / `36px–52px` mobile, line-height `0.9`, tracking `-0.025em`, uppercase): Hero monumental nameplate (`UMAIR SHAHID`), tilted `-1.6deg`, skewed `-6deg`, stretched `scaleY(1.16)`, filtered through `#hero-dry-brush` SVG displacement, and framed by Screaming Aqua offset shadows (`-6px 5px 0 rgba(0,229,199,0.92)`, `4px -3px 0 rgba(0,229,199,0.4)`) and cyan paint-splatter flanks.
- **Headline** (`Finger Paint`, `400`, `36px–60px` / `2.25rem–3.75rem`, line-height `0.95`, tracking `-0.025em`, uppercase): Major section mastheads (`FEATURED DECKS` in Bone White + Hot Pink; `LET'S GET IN TOUCH` in Bone White + Dayglo Lime with `-3px 3px 0 rgba(0,229,199,0.55)` offset shadow).
- **Title** (`Barlow Condensed`, `700` bold italic, `20px–40px` / `1.25rem–2.5rem`, line-height `0.86–1.2`, uppercase): Navigation links (`19px`), brand monogram (`40px`), pill CTAs, deck numbers (`25px–35px`), card headings (`24px–30px`), and metric sticker callouts (`27px–47px`).
- **Body** (`Barlow`, `400–600`, `13px–20px` / `0.8125rem–1.25rem`, line-height `1.45–1.625`; `16px–20px` with `34px–42px` line-height inside the Overview drum roller): Readable summaries, project architecture bullets, work experience highlights, and form inputs (`max-w-2xl` / `max-w-4xl` reading measures).
- **Label** (`JetBrains Mono`, `400–700`, `10px–14px` / `0.625rem–0.875rem`, tracking `0.12em–0.28em`, uppercase, `tabular-nums`): Category badges, date ranges, tech stack pills, form field labels (`12px`, `0.14em`), and footer credits.

### Named Rules

**The Four-Voice Separation Rule.** Reserve `Finger Paint` strictly for monumental hero and section mastheads; use bold italic `Barlow Condensed` for every structural heading, CTA, and deck title; set prose in `Barlow`; lock numeric metrics, timestamps, and stack metadata into tabular `JetBrains Mono`.

**The Self-Hosted Font Rule.** All display, heading, body, and mono faces load locally from `/fonts/*.woff2` with `font-display: swap`—never rely on external font CDNs or system display fallbacks.

## Layout

The page runs as a single vertical narrative wrapped inside `ParticleExperienceWrapper`, combining a pixel-measured desktop first viewport with full-viewport scroll-pinned stages and a standard-flow deck rack.

- **Measured Desktop First Viewport (`md+` / `>= 768px`):** `Hero.tsx` anchors its key landmarks to percentage CSS custom properties measured from the approved `1344 × 756` composition (`--r-hero-nameplate-*`, `--r-portal-centerpiece-*`, `--r-sticker-*`, `--r-cta-*`, `--r-steel-rail-*`, `--r-deck-nose-*`, `--r-scroll-cue-text-*`) inside a locked `100dvh` stage.
- **Header Container:** Fixed `64px` (`h-16`) bar spanning `100%` width, constrained to `max-w-[1440px]` with `px-5` on mobile and `px-[10.42%]` on `md+`.
- **Standard Content Containers:** `Projects` and `Contact` center within `max-w-7xl` (`1280px`, `px-5 sm:px-8 md:px-12`); `WorkExperience` and `Overview` tighten to `max-w-5xl lg:max-w-6xl` (`1024px–1152px`).
- **Scroll-Pinned Stage Cadence:**
  1. `HeroOverviewPortal`: `calc(100dvh + 1950px)` wrapper (`850px` optical portal expansion + `1100px` `Overview` cylindrical drum roller).
  2. `Projects`: Natural vertical flow (`py-16 sm:py-20 md:py-24`) with a responsive `1 → 2 → 4` column deck grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`, `gap-6 lg:gap-5`) framed by `14px` hot-pink and `12px` lime checker strips.
  3. `Skills`: `100dvh` pinned horizontal rail (`end: max(3000, totalScroll * 1.6)`) scrolling 7 domain cards (`w-[82vw] max-w-[350px] sm:w-[400px] md:w-[430px]`) across the bottom band below the 3D WebGL `SKILLS </>` particle mesh.
  4. `WorkExperience`: `100dvh` pinned vertical card stack (`end: +=4400`) interleaving 4 cards at vertical step intervals (`32px` mobile / `46px` tablet / `56px` desktop).
  5. `Contact`: Two-column desktop split (`grid-cols-1 lg:grid-cols-2`, pinned `end: +=1100` on `lg+`, unpinned vertical stack below `1024px`) with direct rail links left, EmailJS message board sliding up on the right, and an anchored single-row footer below.
- **Mobile Adaptation (`< 768px`):** Hero switches from absolute percentage coordinates to a flex column (`pt-20 pb-3 px-4`) stacking the brush title, `224px × 176px` portal plate, wrapping sticker row, full-width pill CTAs, and a 4-column `112px` deck-nose peek (`rounded-t-[44px]`) over a `16px` steel bar.

## Elevation & Depth

Depth is achieved through a hybrid physical-wall and luminous-aperture stack: matte grip-tape surfaces sit behind heavy grounded drop shadows (`0 20px 48px` to `0 24px 60px`), metallic brushed-steel mounting rails create physical shelf separation, and multi-layered neon halos mark active optical portals and primary CTAs.

### Shadow Vocabulary
- **Grounded Card Shadow** (`box-shadow: 0 20px 48px rgba(0, 0, 0, 0.86)`): Applied to `AppCard` plaques floating over the 3D WebGL particle field.
- **Deck Wall Shadow** (`box-shadow: 0 22px 50px rgba(0, 0, 0, 0.82)` front; `0 24px 56px rgba(0, 0, 0, 0.92)` flipped back): Anchors skateboard decks in front of the twin steel wall rails.
- **Message Board Shadow** (`box-shadow: 0 24px 60px rgba(0, 0, 0, 0.92)`): Elevates the Contact form board above the dark particle stage.
- **Metric Sticker Shadow** (`box-shadow: 0 8px 20px rgba(0, 0, 0, 0.72), inset 0 0 0 1px rgba(0, 0, 0, 0.65)`): Lifts weathered matte-vinyl telemetry stickers cleanly off the grip tape.
- **Steel Mounting Bar Shadow** (`box-shadow: 0 6px 18px rgba(0, 0, 0, 0.78), inset 0 1px 0 rgba(255, 255, 255, 0.32)`): Gives metallic bevel depth to horizontal wall rails.
- **Primary CTA Glow** (`box-shadow: 0 0 24px rgba(214, 255, 0, 0.28)`): Subtle Dayglo Lime emission under primary pill actions.
- **Optical Portal Ring Glow** (`box-shadow: 0 0 22px 4px var(--portal-glow-inner), 0 0 56px 14px var(--portal-glow-mid), 0 0 96px 28px var(--portal-glow-outer), inset 0 0 26px 4px var(--portal-glow-inner), inset 0 0 54px 14px var(--portal-glow-mid)`): Dual-tone Screaming Aqua + Hot Pink optical ring expanding during the Hero-to-Overview portal transition.
- **Curtain Seam Glow** (`box-shadow: 0 0 12px color-mix(in srgb, #ff2a85 65%, transparent), 0 0 4px color-mix(in srgb, #d6ff00 75%, transparent)`): Luminous `2px` center split seam on `CurtainLoader`.

### Z-Layer Hierarchy
- `z-0` / `z-20` (dynamic): Sticky `CharacterPointsCanvas` switches behind (`z-0`) during Hero, Projects, Work Experience, and Contact, and rises in front (`z-20`) during Overview and the Skills 3D spring-loop pass (with GLSL fragment occlusion behind skill cards).
- `z-10`–`z-30`: Section content, steel rails (`z-[15]`), hero deck noses (`z-20`), and portal ring (`z-30`).
- `z-[60]` / `z-[70]`: Mobile circular clip-path navigation drawer (`z-[60]`) beneath the fixed `Header` (`z-[70]`).
- `z-[9990]` / `z-[9998]` / `z-[9999]`: `CurtainLoader` (`z-[9990]`), cursor tech-logo trail (`z-[9998]`), and cursor follower ring (`z-[9999]`).

### Named Rules

**The Canvas Occlusion Rule.** The WebGL canvas (`canvas`) must always enforce `pointer-events: none` and drop behind (`z-0`) over text-dense interactive zones (`Projects`, `WorkExperience`, `Contact`) so silkscreen artwork, deck flips, and form inputs stay sharp and unobstructed.

**The No-Glassmorphism Rule.** Cards and boards sit on opaque smoked slate (`#121315`, `#0d0e10`) with crisp ink borders and grounded dark shadows—never blurred translucent white glass cards. Only the fixed `64px` top header bar uses subtle backdrop blur (`bg-[#090a0c]/95 backdrop-blur-md`).

## Shapes

The system contrasts die-cut skateboard curves against crisp, mechanical shop hardware:

- **Die-Cut Skateboard Deck Silhouette:** Front project decks use deep elliptical corners (`104px` desktop / `92px` mobile) framed by a `2px` Natural Maple Veneer border (`#d6b68a` at `80%`), echoing real 7-ply maple deck edges; hero deck noses crop the rounded top arch (`rounded-t-[90px]` desktop / `rounded-t-[44px]` mobile).
- **Flipped Deck Spec Sheet:** Back faces tighten to `44px` corners with a `2px` Dayglo Lime border (`#d6ff00` at `80%`) and a subtle top-right `.halftone-corner` silkscreen dot pattern (`7px × 7px` radial grid) so dense technical bullet lists read cleanly without corner clipping.
- **Full-Pill Actions & Portals (`9999px`):** All `AppButton` variants, verify pills, the circular optical portal aperture, and the `32px` custom cursor follower ring are full pills or circles.
- **Hardware Plaques & Inputs (`16px` / `12px`):** `AppCard` and the Contact message board use `16px` (`rounded-2xl`) corners topped with a crisp `3px` spot-ink edge bar or `14px` checker strip + `.halftone-corner` print accent; `AppInput`, Contact rail links, mobile nav rows, and `.halftone-corner`-accented credential plaques use `12px` (`rounded-xl`).
- **Stamped Tags & Weathered Vinyl Stickers (`4px` / `6px`):** Stack chips (`AppCardPill`), category badges, and tilted telemetry stickers (`-5deg` to `+4.5deg`, with `#sticker-grunge` scuffed SVG frames and the `/assets/plates/sticker-latency.png` vinyl plate) stay tight (`4px–6px` radius).
- **Checker Strips & Bottom Rail:** Repeating `45deg` diagonal checkerboard bars (`14px` Hot Pink on `#0c0c0e` above `Projects` and atop the Contact board; `12px` Dayglo Lime below `Projects`) separate wall zones cleanly, while the Hero desktop base closes with a `28px` translucent dark rail (`bg-[#090a0c]/82 border-t border-foreground/15`).

## Components

### Buttons (`AppButton`)
Tactile directional-ripple pills powered by GSAP where a contrasting circular fill expands from the exact cursor entry point (`0.55s power2.out`) and collapses toward the exit point (`0.4s power2.in`), while the label inverts after a `0.12s` delay (`0.22s`). Press state scales down to `0.97` (`0.12s`) and springs back (`0.2s back.out(2)`).

- **Shape:** Full pill (`9999px` radius), `1px` ring (`--btn-ring`), polymorphic `<a>` or `<button>`.
- **Primary (`primary`):** Solid Dayglo Lime (`#d6ff00`) background, Ink Black (`#0b0c0d`) bold italic `Barlow Condensed` label, `0 0 24px rgba(214,255,0,0.28)` glow; hover ripples Ink Black fill with Dayglo Lime text. Sizes: `sm` (`8px 16px`), `md` (`10px 24px`), `lg` (`14px 28px` / `16px 36px`).
- **Secondary (`secondary`):** Solid Screaming Aqua (`#00e5c7`) fill, Ink Black (`#0b0c0d`) label; hover ripples Ink Black fill with Screaming Aqua text.
- **Outline (`outline`):** Dark grip fill (`rgba(18,19,21,0.92)`), Bone White (`85%`) `2px–2.5px` stroke, Screaming Aqua (`#00e5c7`) label; hover ripples Screaming Aqua fill with Shop Slate text.
- **Ghost (`ghost`):** Transparent fill, Bone White (`#f4f1e8`) label; hover ripples `12%` Bone White wash.
- **Icon (`icon`):** `40px × 40px` circle, `8%` Bone White fill, Screaming Aqua icon rotating `30deg` on hover with aqua tint and `16px` glow (ripple disabled).
- **Focus & Disabled:** `2px` Hot Pink (`#ff2a85`) focus-visible ring with `2px` offset; disabled reduces opacity to `45%`.

### Chips & Metric Stickers
Compact, crisp tags for technical stacks, domain categories, and verified hero proof.

- **Stack Chips (`AppCardPill`):** Tightly rounded (`4px`), `4px 10px` padding, `11px` `JetBrains Mono`. Default uses Pill Graphite (`#1a1c1f`) with `20%` Bone White border and transitions to Screaming Aqua border/text on hover; `primary` and `secondary` variants tint `10%` background with `45%` matching border.
- **Category Badges (`AppCardBadge`):** `4px` radius, `2px 10px` padding, `10px–11px` bold uppercase `JetBrains Mono` (`0.12em` tracking), `15%` tinted background with `60%` matching accent border (`primary`, `secondary`, `tertiary`, or `accent`).
- **Metric Stickers (`.metric-sticker`):** Weathered matte-vinyl fill (`#121315` layered with `-34deg` subtle scuff stripes and corner radial highlight), `2.5px` warm-bone border (`rgba(232,228,216,0.88)`), `4px–6px` radius. Desktop Hero pairs SVG `#sticker-grunge` scuffed vinyl frames (`60FPS`, `DART ISOLATES` with shaded origami Dart prism SVG) alongside the weathered matte-vinyl raster `/assets/plates/sticker-latency.png` (`-25% LATENCY`).

### Cards / Containers (`AppCard`)
Opaque screenprint plaques built to stay razor-sharp over moving 3D WebGL particles.

- **Corner Style:** `16px` (`rounded-2xl`).
- **Background:** Card Slate (`#121315`).
- **Border & Top Accent:** `1px` Bone White at `20%` opacity, crowned by a flush `3px` top ink bar (`primary` `#d6ff00`, `secondary` `#00e5c7`, `tertiary` `#ff2a85`, or `accent` `#f4f1e8`).
- **Shadow Strategy:** Grounded Card Shadow (`0 20px 48px rgba(0, 0, 0, 0.86)`).
- **Internal Padding & Structure:** `20px` mobile / `24px` sm / `28px` md (`p-5 sm:p-6 md:p-7`), composed with `AppCardNumber` (italic `Barlow Condensed` index), `AppCardTitle`, `AppCardBadge`, `AppCardSummary`, and `AppCardFooter` (`12px` top padding over a `1px` `15%` Bone White divider).

### Inputs / Fields (`AppInput`)
Recessed dark inputs featuring a ResizeObserver-measured SVG perimeter border that draws clockwise from top-center on focus (`0.65s power2.out`) and reverses on blur.

- **Style:** `12px` radius (`rounded-xl`), Deep Wall Recess (`#070709` at `60%` opacity), `14px 16px` (`px-4 py-3.5`) internal padding, `14px–16px` `Barlow` text with accessible `65%` Bone White placeholder (`placeholder:text-foreground/65`) and Dayglo Lime typing caret (`caret-color: var(--color-primary)`); resting `1px` SVG stroke at `22%` Bone White.
- **Label:** `12px` bold uppercase `JetBrains Mono` (`0.14em` tracking) at `85%` Bone White with a Dayglo Lime (`#d6ff00`) required asterisk.
- **Focus:** `2px` Screaming Aqua (`#00e5c7`) SVG stroke with `2.5px` SVG drop-shadow glow (`0.65` opacity).
- **Error / Disabled:** Validation errors switch resting and focus strokes plus helper copy (`12px`) to Hot Pink (`#ff2a85`); disabled drops container opacity to `50%`.

### Navigation (`Header`)
Fixed `64px` nocturnal header bar (`bg-[#090a0c]/95 backdrop-blur-md`, `1px` bottom border at `10%` Bone White) with scroll-synchronized active section detection across Lenis and GSAP ScrollTrigger timelines.

- **Brand Lockup:** Italic bold `40px` `Barlow Condensed` `US` monogram + stacked `15.5px` `UMAIR / SHAHID` + Screaming Aqua lightning bolt SVG (`16px × 20px`); hover shifts monogram to Dayglo Lime.
- **Desktop Links (`md+`):** Centered horizontal row (`gap-5 lg:gap-6`) in `19px` bold italic uppercase `Barlow Condensed` (`tracking-[-0.015em]`). Active link turns Dayglo Lime (`#d6ff00`) and triggers `TextSpiralWrap`—a 2.15-turn Hot Pink (`#ff2a85`, `1.7px` stroke) SVG lasso that draws around the label (`0.85s power2.out`) on active or hover and erases on leave (`0.45s power2.in`). Right slot hosts the solid Dayglo Lime `RESUME` pill (`18px`, `min-w-[92px] h-[38px]`).
- **Mobile Drawer (`< 768px`):** `44px × 44px` bordered hamburger button expands a full-screen grip-tape drawer via circular `clip-path` radiating from the button's exact coordinates (`0.55s cubic-bezier(0.76, 0, 0.24, 1)` open / `0.42s` close), staggering numbered nav cards (`01`–`05`) with `0.42s back.out(1.4)` (`0.055s` stagger), full-width `VIEW RESUME` CTA, and direct email/phone links. Locks scroll and closes on `Escape`.

### Signature Components

#### Optical Portal Aperture (`HeroOverviewPortal`)
A `radial-gradient` circular CSS mask centered at `(50%, 50.8%)` inside the Hero's punched portal plate. Scrolling past a `4%` deadzone expands the cutout across `850px` of scroll while scaling a `3px` Hot Pink (`#ff2a85`) ring with the dual-tone Screaming Aqua + Hot Pink `.portal-ring-glow` halo, seamlessly revealing the `Overview` cylindrical drum roller and live 3D WebGL `ABOUT ME` particles behind it.

#### Interactive 3D Flip Project Decks (`Projects`)
Four `530px–550px` tall die-cut skateboard decks hung over twin brushed-steel wall bars inside a `1200px` CSS 3D perspective container (`.deck-perspective`). Clicking or pressing `Enter`/`Space` rotates `.deck-card-inner` `180deg` on the Y-axis (`0.65s cubic-bezier(0.22, 1, 0.36, 1)`, instant under `prefers-reduced-motion`):
- **Front Face:** `104px` die-cut radius, `2px` Natural Maple Veneer border, silkscreen deck artwork plate (`56%` height), numbered stencil title, category badge, verified metric readout, top 4 stack pills, and `FLIP FOR SPECS` (`rotate-cw` SVG) / `LIVE` (`arrow-up-right` SVG) pills.
- **Back Face:** `44px` radius, `2px` Dayglo Lime border, `.halftone-corner` silkscreen dot accent, numbered condensed title with `BACK` button (`rotate-ccw` SVG), 3 accent-dotted engineering highlights, full stack tags in Screaming Aqua mono, and `LIVE DEMO` / `GITHUB` `AppButton` actions.

#### Continuous 3D WebGL Particle Typography (`CharacterPointsCanvas` + `ParticleExperienceWrapper`)
A single sticky React Three Fiber `<Canvas>` (`fov: 45`, `dpr: [1, 2]` desktop / `[1, 1.25]` mobile) reading `--color-foreground` (`#f4f1e8`) and `--color-primary` (`#d6ff00`) into custom GLSL triangle-mesh and additive-point shaders. Driven by one exponentially damped scroll coordinate (`lambda = 10`, zero React re-renders), particles orbit into `ABOUT ME`, scatter into a 3D nebula, form `SKILLS </>`, weave a 3D helical spring loop occluded behind live skill card bounding boxes, coil into `Work Experience`, and resolve into `Let's Get In Touch` beside the Contact form—complete with mouse repulsion and subtle 3D parallax tilt.

#### Split Grip-Tape Shutter (`CurtainLoader`)
Two `50%`-width grip-tape panels meeting at a glowing `2px` Hot Pink → Dayglo Lime → Screaming Aqua seam over a `7xl–9xl` italic tabular progress counter. Upon reaching `100%` (with a `220ms` safety ceiling), the counter fades (`0.12s`) and shutters part outward (`±100%` X, `0.42s expo.inOut`) as the Hero settles into place. Bypasses completely when `prefers-reduced-motion: reduce` is active.

#### Custom Cursor & Tech-Logo Trail (`SmoothCursor`)
Active only on fine-pointer devices (`pointer: fine`, hiding the native cursor). A `32px` circular ring tracks via `gsap.quickTo` (`0.22s power2.out`), expanding to `1.45×` with a Hot Pink border and `12%` tint over interactive elements, while spawning alternating tilted (`±4deg–9deg`) tech-stack logo badges along free-space cursor travel.

## Do's and Don'ts

### Do:
- **Do** keep every full-screen surface grounded in matte Grip-Tape Black (`#0c0c0e`), Deep Wall Recess (`#070709`), or opaque Card Slate (`#121315`) so the three silkscreen spot inks retain maximum contrast.
- **Do** use Ink Black (`#0b0c0d`) text on every Dayglo Lime (`#d6ff00`), Screaming Aqua (`#00e5c7`), and Bone White (`#f4f1e8`) pill or badge.
- **Do** respect the four-font role split: `Finger Paint` for monumental mastheads, bold italic `Barlow Condensed` for headings/CTAs/nav, `Barlow` for prose/inputs, and tabular `JetBrains Mono` for metadata and metrics.
- **Do** separate major wall sections with skate-shop hardware—the brushed-steel mounting rail (`.steel-mounting-bar`) or `12px–14px` diagonal checker strips (`.checker-strip-pink`, `.checker-strip-lime`).
- **Do** use authored SVG icons via `AppIcon` (`rotate-cw`, `rotate-ccw`, `arrow-down`, `arrow-up-right`, `arrow-right`, `download`, `external-link`) for every directional or action glyph.
- **Do** honor `prefers-reduced-motion: reduce` on every GSAP timeline, 3D deck flip, procedural SVG veil, curtain shutter, and scroll-pinned reveal.
- **Do** keep `pointer-events: none` on the WebGL canvas and layer it behind (`z-0`) interactive deck walls, card stacks, and form surfaces.

### Don't:
- **Don't** reintroduce light-mode backgrounds, midnight-plum gradients, or frosted white glassmorphic cards that break the opaque grip-tape deck-wall material system.
- **Don't** use `Finger Paint` for body copy, card descriptions, form inputs, or navigation items—its brush silhouette only reads cleanly at display and section-masthead scale (`>= 36px`).
- **Don't** flood full-width sections or card bodies with Dayglo Lime (`#d6ff00`), Screaming Aqua (`#00e5c7`), or Hot Pink (`#ff2a85`); confine spot inks to CTAs, `3px` card edge bars, portal glows, and silkscreen highlights.
- **Don't** introduce external font CDN links or unhosted display fonts; load typography strictly from the self-hosted `/fonts/*.woff2` bundle.
- **Don't** add monospace eyebrow/kicker labels above section or card headings or embed raw Unicode arrow/rotate glyphs (`↓`, `↗`, `↻`, `↺`) in UI controls—use direct headings and authored `AppIcon` SVGs.
- **Don't** introduce off-palette earth-tone or legacy theme tokens outside the semantic grip-tape silkscreen tokens (`--color-primary`, `--color-secondary`, `--color-tertiary`, `--color-background`, `--color-foreground`, `--color-maple`).
