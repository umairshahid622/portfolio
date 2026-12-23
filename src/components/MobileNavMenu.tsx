import {
  useEffect,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type MouseEvent,
} from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import TextSpiralWrap from "./TextSpiralWrap";
import AppButton from "./AppButton";

export interface MobileNavItem {
  label: string;
  href: string;
  strokeColor: string;
}

export interface HandDrawnArrowMenuButtonProps {
  isOpen: boolean;
  onToggle: () => void;
  className?: string;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Normalized 2-turn hand-sketched spiral ring around the hamburger button when active
const BUTTON_SPIRAL_RING =
  "M 8 20 C 9 11, 18 5, 28 5.5 C 38 6, 45 14, 44.5 24 C 44 35, 35 43.5, 24 44 C 13 44.5, 5.5 36.5, 5.5 25.5 C 5.5 14.5, 13.5 6.5, 25 6.5 C 36.5 6.5, 43.5 13.5, 43 24.5 C 42.5 35.5, 34 42.5, 23 42.5";

/**
 * Hand-drawn SVG arrow hamburger icon with spiral-matched organic ink texture.
 * Three hand-sketched arrows (top ->, middle <-, bottom ->) morph smoothly into
 * crossed hand-drawn arrows (X) + a sketched spiral halo when opened.
 */
export function HandDrawnArrowMenuButton({
  isOpen,
  onToggle,
  className = "",
}: HandDrawnArrowMenuButtonProps) {
  const topArrowRef = useRef<SVGGElement>(null);
  const midArrowRef = useRef<SVGGElement>(null);
  const botArrowRef = useRef<SVGGElement>(null);
  const ringPathRef = useRef<SVGPathElement>(null);
  const iconTlRef = useRef<gsap.core.Timeline | null>(null);

  // Build ONE single reversible GSAP timeline on mount (zero svgOrigin accumulation/drift)
  useEffect(() => {
    const top = topArrowRef.current;
    const mid = midArrowRef.current;
    const bot = botArrowRef.current;
    const ring = ringPathRef.current;
    if (!top || !mid || !bot) return;

    gsap.set([top, mid, bot], {
      x: 0,
      y: 0,
      rotation: 0,
      scale: 1,
      scaleX: 1,
      opacity: 1,
      transformOrigin: "50% 50%",
    });

    const ringLen = ring ? ring.getTotalLength() : 0;
    if (ring) {
      gsap.set(ring, {
        strokeDasharray: ringLen,
        strokeDashoffset: ringLen,
        opacity: 0,
      });
    }

    const tl = gsap.timeline({ paused: true });

    tl.to(
      top,
      {
        y: 10,
        rotation: 45,
        scale: 0.86,
        duration: 0.36,
        ease: "back.out(1.55)",
      },
      0
    );
    tl.to(
      mid,
      {
        x: -10,
        opacity: 0,
        scaleX: 0.4,
        duration: 0.22,
        ease: "power2.in",
      },
      0
    );
    tl.to(
      bot,
      {
        y: -10,
        rotation: -45,
        scale: 0.86,
        duration: 0.36,
        ease: "back.out(1.55)",
      },
      0
    );

    if (ring) {
      tl.set(ring, { opacity: 1 }, 0);
      tl.to(
        ring,
        {
          strokeDashoffset: 0,
          duration: 0.56,
          ease: "power2.out",
        },
        0.04
      );
    }

    iconTlRef.current = tl;

    return () => {
      tl.kill();
      iconTlRef.current = null;
    };
  }, []);

  useEffect(() => {
    const tl = iconTlRef.current;
    if (!tl) return;

    if (prefersReducedMotion()) {
      tl.progress(isOpen ? 1 : 0).pause();
      return;
    }

    if (isOpen) {
      tl.timeScale(1).play();
    } else {
      tl.timeScale(1.25).reverse();
    }
  }, [isOpen]);

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
      aria-expanded={isOpen}
      aria-controls="mobile-nav-panel"
      className={`mobile-menu-trigger relative inline-flex items-center justify-center w-12 h-12 rounded-full cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 48 48"
        fill="none"
        className="w-11 h-11 overflow-visible"
      >
        <defs>
          {/* Organic hand-sketched ink wobble matching TextSpiralWrap texture */}
          <filter
            id="mobile-arrow-sketch"
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.09"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="1.35"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>

        {/* Hand-sketched spiral halo drawn when menu is open */}
        <path
          ref={ringPathRef}
          d={BUTTON_SPIRAL_RING}
          stroke="var(--color-pink)"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#mobile-arrow-sketch)"
          style={{ opacity: 0 }}
        />

        {/* Three Stacked Hand-Drawn SVG Arrows (each anchored in a static translate wrapper so svgOrigin 0 0 never drifts) */}
        <g
          filter="url(#mobile-arrow-sketch)"
          stroke="var(--color-foreground)"
          strokeWidth="2.15"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Top Arrow (pointing right ->) */}
          <g transform="translate(24 14)">
            <g ref={topArrowRef}>
              <path d="M -13.5 0.8 C -7 -0.6, 3 -0.5, 12.2 0.2" />
              <path d="M 7.2 -3.9 C 9.4 -2.1, 11.1 -0.9, 12.8 0.2 C 10.8 1.5, 9.1 2.9, 7.4 4.4" />
              <path
                d="M -12 1.6 C -5 0.6, 4 0.5, 10.8 0.9"
                strokeWidth="0.95"
                opacity="0.45"
              />
            </g>
          </g>

          {/* Middle Arrow (pointing left <-) */}
          <g transform="translate(24 24)">
            <g ref={midArrowRef}>
              <path d="M 13.5 0.4 C 6 -0.6, -4.5 -0.4, -12.6 0.2" />
              <path d="M -7.6 -3.9 C -9.7 -2.2, -11.4 -0.9, -13.1 0.2 C -11.1 1.4, -9.3 2.8, -7.7 4.2" />
              <path
                d="M 11.8 1.2 C 4.5 0.6, -4.5 0.6, -11.2 0.9"
                strokeWidth="0.95"
                opacity="0.45"
              />
            </g>
          </g>

          {/* Bottom Arrow (pointing right ->) */}
          <g transform="translate(24 34)">
            <g ref={botArrowRef}>
              <path d="M -13.2 0.5 C -6 -0.6, 3.5 -0.5, 12.2 0.1" />
              <path d="M 7.2 -4.0 C 9.4 -2.3, 11.1 -1.0, 12.8 0.1 C 10.8 1.3, 9.1 2.8, 7.4 4.2" />
              <path
                d="M -11.5 1.3 C -4.5 0.5, 4 0.4, 10.6 0.8"
                strokeWidth="0.95"
                opacity="0.45"
              />
            </g>
          </g>
        </g>
      </svg>
    </button>
  );
}

export interface MobileNavPanelProps {
  isOpen: boolean;
  links: readonly MobileNavItem[];
  activeHref: string | null;
  onClose: () => void;
  onSelectLink: (
    event: MouseEvent<HTMLAnchorElement>,
    href: string | null
  ) => void;
}

// Double-pass hand-sketched panel border in normalized 340 x 540 viewBox
const HAND_BORDER_PRIMARY =
  "M 24 8 C 98 5.2, 238 6.4, 315 8.8 C 329 9.4, 334.5 16.5, 333.8 31 C 332.2 145, 334.8 386, 332.6 508 C 332.1 524, 326 531.8, 312 532.4 C 232 534.8, 96 532.6, 25 531.6 C 11.2 531.2, 5.8 523.5, 6.4 509 C 8.2 392, 5.4 152, 7.2 30 C 7.7 15.2, 13.4 8.6, 24 8 Z";

const HAND_BORDER_SKETCH =
  "M 30 11.4 C 116 9.1, 246 8.2, 317 11.8 C 327.5 12.6, 331.4 19.4, 331.1 34 C 330.1 154, 331.9 392, 330.2 509 C 329.8 521.4, 323.5 528.8, 309 529.6 C 224 531.5, 92 529.8, 22 528.4 C 12.4 527.8, 9.2 520.2, 9.6 507 C 10.6 385, 8.6 144, 10.2 28 C 10.8 16.5, 16.8 11.9, 30 11.4";

const HAND_DIVIDER_PATH =
  "M 2 6 C 58 3.2, 146 7.8, 212 4.6 C 254 2.8, 290 6.5, 318 5.1";

const HAND_DIVIDER_SKETCH =
  "M 6 7.4 C 72 5.4, 164 8.6, 232 6.2 C 266 5.1, 296 7.2, 314 6.6";

function HandDrawnDivider({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 12"
      preserveAspectRatio="none"
      fill="none"
      className={`w-full h-3 overflow-visible ${className}`}
    >
      <path
        d={HAND_DIVIDER_PATH}
        stroke="var(--color-foreground)"
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.28"
        vectorEffect="non-scaling-stroke"
        filter="url(#mobile-panel-sketch)"
      />
      <path
        d={HAND_DIVIDER_SKETCH}
        stroke="var(--color-foreground)"
        strokeWidth="0.85"
        strokeLinecap="round"
        opacity="0.16"
        vectorEffect="non-scaling-stroke"
        filter="url(#mobile-panel-sketch)"
      />
    </svg>
  );
}

/**
 * Hand-drawn sketchbook mobile navigation panel with textured ink borders,
 * active spiral-wrapped links, resume CTA, and direct Email & WhatsApp actions.
 */
export function MobileNavPanel({
  isOpen,
  links,
  activeHref,
  onClose,
  onSelectLink,
}: MobileNavPanelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const borderPrimaryRef = useRef<SVGPathElement>(null);
  const borderSketchRef = useRef<SVGPathElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  // Lock background scroll & bind Escape + md breakpoint auto-close
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const onResize = () => {
      if (window.innerWidth >= 768) onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [isOpen, onClose]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const backdrop = backdropRef.current;
    const panel = panelRef.current;
    const primaryBorder = borderPrimaryRef.current;
    const sketchBorder = borderSketchRef.current;
    if (!container || !backdrop || !panel) return;

    const items = panel.querySelectorAll("[data-mobile-nav-item]");
    const reduced = prefersReducedMotion();

    tlRef.current?.kill();

    if (isOpen) {
      gsap.set(container, { pointerEvents: "auto", visibility: "visible" });

      if (reduced) {
        gsap.set(backdrop, { opacity: 1 });
        gsap.set(panel, { opacity: 1, y: 0, scale: 1, rotation: 0 });
        gsap.set(items, { opacity: 1, x: 0 });
        if (primaryBorder) {
          const len = primaryBorder.getTotalLength();
          gsap.set(primaryBorder, {
            strokeDasharray: len,
            strokeDashoffset: 0,
            opacity: 0.72,
          });
        }
        if (sketchBorder) {
          const len = sketchBorder.getTotalLength();
          gsap.set(sketchBorder, {
            strokeDasharray: len,
            strokeDashoffset: 0,
            opacity: 0.34,
          });
        }
        return;
      }

      const tl = gsap.timeline();
      tlRef.current = tl;

      gsap.set(backdrop, { opacity: 0 });
      gsap.set(panel, { opacity: 0, y: -18, scale: 0.96, rotation: -0.6 });
      gsap.set(items, { opacity: 0, x: -16 });

      if (primaryBorder) {
        const len = primaryBorder.getTotalLength();
        gsap.set(primaryBorder, {
          strokeDasharray: len,
          strokeDashoffset: len,
          opacity: 0.76,
        });
      }
      if (sketchBorder) {
        const len = sketchBorder.getTotalLength();
        gsap.set(sketchBorder, {
          strokeDasharray: len,
          strokeDashoffset: len,
          opacity: 0.36,
        });
      }

      tl.to(backdrop, { opacity: 1, duration: 0.26, ease: "power2.out" }, 0);
      tl.to(
        panel,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotation: 0,
          duration: 0.38,
          ease: "back.out(1.35)",
        },
        0.04
      );

      // Draw both hand-sketched textured border passes around the panel
      if (primaryBorder) {
        tl.to(
          primaryBorder,
          {
            strokeDashoffset: 0,
            duration: 0.68,
            ease: "power2.out",
          },
          0.1
        );
      }
      if (sketchBorder) {
        tl.to(
          sketchBorder,
          {
            strokeDashoffset: 0,
            duration: 0.78,
            ease: "power2.out",
          },
          0.16
        );
      }

      tl.to(
        items,
        {
          opacity: 1,
          x: 0,
          duration: 0.36,
          stagger: 0.045,
          ease: "power3.out",
          clearProps: "transform",
        },
        0.16
      );
    } else {
      if (reduced) {
        gsap.set(container, { pointerEvents: "none", visibility: "hidden" });
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(container, { pointerEvents: "none", visibility: "hidden" });
        },
      });
      tlRef.current = tl;

      tl.to(
        panel,
        {
          opacity: 0,
          y: -14,
          scale: 0.97,
          duration: 0.22,
          ease: "power2.in",
        },
        0
      );
      tl.to(backdrop, { opacity: 0, duration: 0.22, ease: "power2.in" }, 0.04);
    }

    return () => {
      tlRef.current?.kill();
    };
  }, [isOpen]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={containerRef}
      aria-hidden={!isOpen}
      style={{ visibility: "hidden", pointerEvents: "none" }}
      className="fixed inset-0 z-50 md:hidden"
    >
      {/* Warm Paper Backdrop Veil */}
      <div
        ref={backdropRef}
        onClick={onClose}
        className="mobile-nav-backdrop absolute inset-0"
      />

      {/* Sketchbook Panel Container Positioned Cleanly Below the Navbar */}
      <div className="relative z-10 w-full max-w-md mx-auto px-4 pt-20 pb-6 h-full flex items-start justify-center pointer-events-none">
        <div
          id="mobile-nav-panel"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className="mobile-nav-panel pointer-events-auto relative w-full max-h-[calc(100vh-6.25rem)] rounded-[24px] px-6 py-5 flex flex-col overflow-y-auto will-change-transform"
        >
          {/* Hand-Drawn Textured Double-Stroke Border Overlay */}
          <svg
            aria-hidden="true"
            viewBox="0 0 340 540"
            preserveAspectRatio="none"
            fill="none"
            className="pointer-events-none absolute inset-0 w-full h-full z-20 overflow-visible"
          >
            <defs>
              <filter
                id="mobile-panel-sketch"
                x="-10%"
                y="-10%"
                width="120%"
                height="120%"
              >
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.065"
                  numOctaves="3"
                  seed="11"
                  result="noise"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="noise"
                  scale="1.8"
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </filter>
            </defs>

            <path
              ref={borderPrimaryRef}
              d={HAND_BORDER_PRIMARY}
              stroke="var(--color-foreground)"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              filter="url(#mobile-panel-sketch)"
            />
            <path
              ref={borderSketchRef}
              d={HAND_BORDER_SKETCH}
              stroke="var(--color-foreground)"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              filter="url(#mobile-panel-sketch)"
            />
          </svg>

          {/* Panel Header */}
          <div
            data-mobile-nav-item
            className="relative z-10 flex items-center justify-between gap-3 pb-2"
          >
            <span className="font-body text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
              Menu · Navigation
            </span>
            <span className="font-body text-[11px] font-semibold text-muted">
              Umair Shahid
            </span>
          </div>

          <HandDrawnDivider className="relative z-10 mb-2" />

          {/* Section Links with Spiral Active Indicators & Hand-Drawn Mini Arrows */}
          <nav aria-label="Mobile navigation" className="relative z-10 py-1">
            <ul className="flex flex-col gap-1.5">
              {links.map((item, idx) => {
                const isActive = activeHref === item.href;
                return (
                  <li key={item.href} data-mobile-nav-item>
                    <a
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={(event) => {
                        onSelectLink(event, item.href);
                        onClose();
                      }}
                      style={
                        {
                          "--mobile-link-accent": item.strokeColor,
                        } as CSSProperties
                      }
                      className="mobile-nav-link group flex items-center justify-between gap-4 rounded-xl px-3 py-2.5"
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="mobile-nav-index font-body text-xs font-bold tabular-nums tracking-[0.1em]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <TextSpiralWrap
                          active={isActive}
                          strokeColor={item.strokeColor}
                          strokeWidth={1.9}
                          svgClassName="absolute -inset-x-4 -inset-y-1.5 w-[calc(100%+2rem)] h-[calc(100%+0.75rem)] pointer-events-none z-20 overflow-visible"
                        >
                          <span className="font-rubik text-lg font-bold tracking-[-0.02em] text-foreground">
                            {item.label}
                          </span>
                        </TextSpiralWrap>
                      </div>

                      {/* Hand-drawn mini arrow indicator */}
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 16"
                        fill="none"
                        className="mobile-nav-arrow w-5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M 2 8.4 C 7 7.6, 14 7.7, 20.5 8.1" />
                        <path d="M 15.5 3.6 C 17.5 5.4, 19.2 6.8, 21 8.1 C 19.1 9.5, 17.4 10.9, 15.6 12.6" />
                      </svg>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <HandDrawnDivider className="relative z-10 my-2.5" />

          {/* Bottom Content: Resume CTA + Direct Email & WhatsApp Links */}
          <div data-mobile-nav-item className="relative z-10 space-y-3 pt-1">
            <AppButton
              href="/Resume.pdf"
              target="_blank"
              variant="primary"
              accent="ink"
              size="md"
              className="font-rubik w-full"
              onClick={onClose}
            >
              View Resume
            </AppButton>

            <div className="grid grid-cols-2 gap-2.5 pt-0.5">
              <a
                href="mailto:shahidumair622@gmail.com"
                style={
                  { "--contact-accent": "var(--color-pink)" } as CSSProperties
                }
                className="contact-channel-card rounded-xl border px-3 py-2.5 flex items-center gap-2 min-w-0"
              >
                <span className="contact-channel-icon w-7 h-7 rounded-lg border flex items-center justify-center shrink-0">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="w-3.5 h-3.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2.5" />
                    <path d="m3.5 7 8.5 6 8.5-6" />
                  </svg>
                </span>
                <span className="font-rubik text-xs font-semibold text-foreground truncate">
                  Email
                </span>
              </a>

              <a
                href="https://wa.me/923215215701"
                target="_blank"
                rel="noopener noreferrer"
                style={
                  { "--contact-accent": "var(--color-green)" } as CSSProperties
                }
                className="contact-channel-card rounded-xl border px-3 py-2.5 flex items-center gap-2 min-w-0"
              >
                <span className="contact-channel-icon w-7 h-7 rounded-lg border flex items-center justify-center shrink-0">
                  <span
                    aria-hidden="true"
                    className="contact-whatsapp-icon w-3.5 h-3.5"
                  />
                </span>
                <span className="font-rubik text-xs font-semibold text-foreground truncate">
                  WhatsApp
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
