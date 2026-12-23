import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export interface FocusBorderOverlayProps {
  /** Whether the border should draw from Top-Right & Bottom-Left, merge, and glow */
  active: boolean;
  /** Border radius in CSS px matching the wrapped element (e.g. 12 for rounded-xl, 16 for rounded-2xl) */
  radius?: number;
  /** Stroke width in px */
  strokeWidth?: number;
  /** CSS color variable for the border & glow */
  colorVar?: string;
}

/**
 * Pixel-accurate SVG border trace overlay driven by GSAP.
 *
 * On active:
 * 1. Four rounded-perimeter branches draw out simultaneously from the Top-Right
 *    and Bottom-Left corners along all four edges.
 * 2. Branches collide and merge seamlessly at the Top-Left and Bottom-Right corners.
 * 3. Right at merge, a soft luminous glow blooms along the completed border and
 *    settles into a crisp focused aura.
 */
export default function FocusBorderOverlay({
  active,
  radius = 12,
  strokeWidth = 1.75,
  colorVar = "var(--color-pink)",
}: FocusBorderOverlayProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const glowRectRef = useRef<SVGRectElement>(null);
  const auraRectRef = useRef<SVGRectElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0, radiusPx: radius });

  // Measure exact unscaled CSS layout box & computed border-radius (immune to parent GSAP scale)
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const update = () => {
      const width = el.offsetWidth;
      const height = el.offsetHeight;
      const computedRadius = el.parentElement
        ? parseFloat(getComputedStyle(el.parentElement).borderTopLeftRadius)
        : NaN;
      const radiusPx =
        Number.isFinite(computedRadius) && computedRadius > 0
          ? computedRadius
          : radius;

      setSize((prev) =>
        prev.width === width &&
        prev.height === height &&
        prev.radiusPx === radiusPx
          ? prev
          : { width, height, radiusPx }
      );
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [radius]);

  // Drive corner-to-corner draw -> merge -> glow bloom with GSAP
  useEffect(() => {
    const paths = pathRefs.current.filter(
      (p): p is SVGPathElement => p !== null
    );
    const glowRect = glowRectRef.current;
    const auraRect = auraRectRef.current;

    if (paths.length === 0 || size.width <= 0 || size.height <= 0) return;

    tlRef.current?.kill();

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      paths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, {
          strokeDasharray: len,
          strokeDashoffset: active ? 0 : len,
          opacity: active ? 1 : 0,
        });
      });
      if (glowRect) gsap.set(glowRect, { opacity: active ? 0.18 : 0 });
      if (auraRect) gsap.set(auraRect, { opacity: active ? 0.09 : 0 });
      return;
    }

    if (active) {
      const tl = gsap.timeline();
      tlRef.current = tl;

      // Measure exact pixel length of each branch so Top-Right & Bottom-Left
      // strokes race in dead-sync across every browser and collide at merge.
      paths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, {
          strokeDasharray: len,
          strokeDashoffset: len,
          opacity: 1,
        });
        tl.to(
          p,
          {
            strokeDashoffset: 0,
            duration: 0.48,
            ease: "power2.inOut",
          },
          0
        );
      });

      if (glowRect) gsap.set(glowRect, { opacity: 0 });
      if (auraRect) gsap.set(auraRect, { opacity: 0 });

      // Phase 2: Subtle luminous glow bloom right as the strokes fuse
      if (glowRect) {
        tl.to(
          glowRect,
          {
            opacity: 0.38,
            duration: 0.18,
            ease: "power2.out",
          },
          0.42
        ).to(
          glowRect,
          {
            opacity: 0.18,
            duration: 0.36,
            ease: "power2.out",
          },
          0.6
        );
      }

      if (auraRect) {
        tl.to(
          auraRect,
          {
            opacity: 0.2,
            duration: 0.2,
            ease: "power2.out",
          },
          0.42
        ).to(
          auraRect,
          {
            opacity: 0.09,
            duration: 0.36,
            ease: "power2.out",
          },
          0.62
        );
      }
    } else {
      const tl = gsap.timeline();
      tlRef.current = tl;

      if (glowRect) {
        tl.to(glowRect, { opacity: 0, duration: 0.18, ease: "power2.out" }, 0);
      }
      if (auraRect) {
        tl.to(auraRect, { opacity: 0, duration: 0.18, ease: "power2.out" }, 0);
      }
      paths.forEach((p) => {
        const len = p.getTotalLength();
        tl.to(
          p,
          {
            strokeDashoffset: len,
            duration: 0.3,
            ease: "power2.in",
          },
          0.02
        );
      });
      tl.to(
        paths,
        {
          opacity: 0,
          duration: 0.12,
          ease: "power1.out",
        },
        0.22
      );
    }

    return () => {
      tlRef.current?.kill();
    };
  }, [active, size.width, size.height, size.radiusPx]);

  const { width: w, height: h, radiusPx } = size;
  const hasBox = w > strokeWidth * 2 && h > strokeWidth * 2;

  let branches: string[] = [];
  let r = 0;
  const o = strokeWidth / 2;

  if (hasBox) {
    const x0 = o;
    const y0 = o;
    const x1 = w - o;
    const y1 = h - o;
    r = Math.max(2, Math.min(radiusPx - o, (w - strokeWidth) / 2, (h - strokeWidth) / 2));
    const insetCorner = r * (1 - Math.SQRT1_2);

    const trX = x1 - insetCorner;
    const trY = y0 + insetCorner;
    const blX = x0 + insetCorner;
    const blY = y1 - insetCorner;
    const tlX = x0 + insetCorner;
    const tlY = y0 + insetCorner;
    const brX = x1 - insetCorner;
    const brY = y1 - insetCorner;

    const f = (n: number) => n.toFixed(2);

    branches = [
      // Top-Right -> Top-Left (CCW around TR & TL)
      `M ${f(trX)} ${f(trY)} A ${f(r)} ${f(r)} 0 0 0 ${f(x1 - r)} ${f(y0)} L ${f(x0 + r)} ${f(y0)} A ${f(r)} ${f(r)} 0 0 0 ${f(tlX)} ${f(tlY)}`,
      // Top-Right -> Bottom-Right (CW around TR & BR)
      `M ${f(trX)} ${f(trY)} A ${f(r)} ${f(r)} 0 0 1 ${f(x1)} ${f(y0 + r)} L ${f(x1)} ${f(y1 - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(brX)} ${f(brY)}`,
      // Bottom-Left -> Top-Left (CW around BL & TL)
      `M ${f(blX)} ${f(blY)} A ${f(r)} ${f(r)} 0 0 1 ${f(x0)} ${f(y1 - r)} L ${f(x0)} ${f(y0 + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(tlX)} ${f(tlY)}`,
      // Bottom-Left -> Bottom-Right (CCW around BL & BR)
      `M ${f(blX)} ${f(blY)} A ${f(r)} ${f(r)} 0 0 0 ${f(x0 + r)} ${f(y1)} L ${f(x1 - r)} ${f(y1)} A ${f(r)} ${f(r)} 0 0 0 ${f(brX)} ${f(brY)}`,
    ];
  }

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-visible"
    >
      {hasBox && (
        <svg
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          fill="none"
          className="block w-full h-full overflow-visible"
        >
          {/* Soft outer bloom glow on merge */}
          <rect
            ref={auraRectRef}
            x={o}
            y={o}
            width={w - strokeWidth}
            height={h - strokeWidth}
            rx={r}
            ry={r}
            stroke={colorVar}
            strokeWidth={strokeWidth * 2.4}
            opacity={0}
            className="contact-border-aura"
          />

          {/* Tight inner glow on merge */}
          <rect
            ref={glowRectRef}
            x={o}
            y={o}
            width={w - strokeWidth}
            height={h - strokeWidth}
            rx={r}
            ry={r}
            stroke={colorVar}
            strokeWidth={strokeWidth * 1.25}
            opacity={0}
            className="contact-border-glow"
          />

          {/* Four animated border branches originating from Top-Right & Bottom-Left */}
          {branches.map((d, idx) => (
            <path
              key={idx}
              ref={(el) => {
                pathRefs.current[idx] = el;
              }}
              d={d}
              stroke={colorVar}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0}
            />
          ))}
        </svg>
      )}
    </div>
  );
}
