import { useEffect, useRef } from "react";
import p5 from "p5";

interface PaletteRGB {
  r: number;
  g: number;
  b: number;
}

interface FluxNode {
  x: number;
  baseY: number;
  y: number;
  vy: number;
  energy: number;
}

interface MagneticLine {
  nodes: FluxNode[];
  colorIndex: number;
  phase: number;
  amp: number;
  freq: number;
  baseAlpha: number;
  baseWeight: number;
}

interface PluckWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  sign: number; // +1 repel, -1 attract
}

function parseCssColor(raw: string): PaletteRGB {
  const value = raw.trim();
  if (value.startsWith("#")) {
    const hex = value.slice(1);
    const full =
      hex.length === 3
        ? hex
            .split("")
            .map((c) => c + c)
            .join("")
        : hex;
    const num = parseInt(full, 16);
    if (Number.isFinite(num)) {
      return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
    }
  }
  const match = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (match) {
    return {
      r: Number(match[1]),
      g: Number(match[2]),
      b: Number(match[3]),
    };
  }
  return { r: 23, g: 20, b: 14 };
}

function readThemeColors() {
  const styles = getComputedStyle(document.documentElement);
  const accentVars = [
    "--color-orange",
    "--color-purple",
    "--color-green",
    "--color-blue",
    "--color-pink",
  ];
  return {
    palette: accentVars.map((name) =>
      parseCssColor(styles.getPropertyValue(name))
    ),
    muted: parseCssColor(styles.getPropertyValue("--color-muted")),
  };
}

/**
 * Full-app p5.js background featuring pure, continuous, interactive magnetic lines
 * ("Elastic Flux") — zero arrows, zero needles, zero dots.
 *
 * - Spans unbroken damped spring-coupled curves edge-to-edge across the viewport.
 * - Moving the cursor smoothly bends, bows, and magnetically draws/parts nearby lines
 *   while brightening their ink weight inside the magnetic influence field.
 * - Clicking any open canvas plucks a traveling wave across the lines and alternates
 *   between magnetic attraction and repulsion.
 */
export default function BackgroundArtCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const seed = Math.floor(1000 + Math.random() * 8999);
    const { palette, muted } = readThemeColors();
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const sketch = (p: p5) => {
      let lines: MagneticLine[] = [];
      const plucks: PluckWave[] = [];
      let time = 0;
      let lastScrollY = window.scrollY;
      let scrollVel = 0;
      let magnetMode = -1; // -1 = attract toward cursor, +1 = repel around cursor

      const pointer = {
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.5,
        vx: 0,
        vy: 0,
        prevX: window.innerWidth * 0.5,
        prevY: window.innerHeight * 0.5,
        active: false,
      };

      const buildLines = (w: number, h: number) => {
        p.randomSeed(seed);
        lines = [];

        const lineCount = w < 640 ? 16 : w < 1024 ? 22 : 26;
        const segments = w < 640 ? 46 : 72;
        const topPad = h * 0.04;
        const usableH = h - topPad * 2;
        const gap = usableH / Math.max(1, lineCount - 1);
        const startColor = Math.floor(p.random(0, palette.length));

        for (let i = 0; i < lineCount; i++) {
          const baseY = topPad + i * gap;
          const nodes: FluxNode[] = [];
          for (let s = 0; s <= segments; s++) {
            const x = (s / segments) * w;
            nodes.push({
              x,
              baseY,
              y: baseY,
              vy: 0,
              energy: 0,
            });
          }

          lines.push({
            nodes,
            colorIndex: (startColor + Math.floor(i / 2)) % palette.length,
            phase: p.random(0, p.TWO_PI) + i * 0.32,
            amp: p.random(7, 15),
            freq: p.random(1.1, 2.2),
            baseAlpha: p.random(0.11, 0.2),
            baseWeight: p.random(0.95, 1.35),
          });
        }
      };

      const drawLines = (w: number, h: number, animate: boolean) => {
        const pullRadius = w < 640 ? 140 : 210;
        const pullStrength = w < 640 ? 42 : 66;
        const springK = 0.055;
        const neighborK = 0.12;
        const damping = 0.83;

        // Soft vertical falloff so lines breathe gently near the very top/bottom navbar edges
        p.noFill();
        p.strokeJoin(p.ROUND);
        p.strokeCap(p.ROUND);

        for (let li = 0; li < lines.length; li++) {
          const line = lines[li];
          const nodes = line.nodes;
          const nCount = nodes.length;
          let maxLineEnergy = 0;

          // Update spring-coupled magnetic displacement along each node
          for (let s = 0; s < nCount; s++) {
            const nd = nodes[s];
            const nx = nd.x / w;

            // Gentle living harmonic rest contour driven by seeded p5 noise + sine
            const noiseDrift =
              (p.noise(nx * 1.9 + li * 0.18, li * 0.24, time * 0.18) - 0.5) * 34;
            const waveDrift =
              Math.sin(nx * p.TWO_PI * line.freq + time * 0.55 + line.phase) *
              line.amp;
            const restY = nd.baseY + noiseDrift + waveDrift;

            if (animate) {
              // Pin far-left and far-right endpoints subtly so lines always anchor edge-to-edge
              const edgePin = Math.min(1, Math.min(nx, 1 - nx) * 8);

              // Hooke's law restoration back to rest contour
              let force = (restY - nd.y) * springK;

              // Smooth elastic coupling with left/right neighbor nodes (keeps curve fluid & kink-free)
              if (s > 0 && s < nCount - 1) {
                const avgNeighborY = (nodes[s - 1].y + nodes[s + 1].y) * 0.5;
                force += (avgNeighborY - nd.y) * neighborK;
              }

              // Subtle scroll velocity shear
              force += scrollVel * 0.032 * edgePin * Math.sin(nx * p.PI);

              let targetEnergy = 0;

              // Live interactive cursor magnetic field (attract or repel based on magnetMode)
              if (pointer.active) {
                const dx = nd.x - pointer.x;
                const dy = nd.baseY - pointer.y;
                const dist = Math.hypot(dx, dy);
                if (dist < pullRadius && dist > 1) {
                  const falloff = Math.pow(1 - dist / pullRadius, 1.65);
                  const dirY = dy === 0 ? 1 : dy / Math.abs(dy);

                  // Attract pulls line gracefully toward pointer.y; Repel bows it smoothly away
                  const targetPull =
                    magnetMode < 0
                      ? (pointer.y - restY) * falloff * 0.65
                      : dirY * falloff * pullStrength;

                  force += targetPull * 0.11 + pointer.vy * falloff * 0.06;
                  targetEnergy = Math.max(targetEnergy, falloff);
                }
              }

              // Click-triggered traveling magnetic pluck wave
              for (let pi = 0; pi < plucks.length; pi++) {
                const pw = plucks[pi];
                const dist = Math.hypot(nd.x - pw.x, nd.baseY - pw.y);
                const band = Math.abs(dist - pw.radius);
                if (band < 46) {
                  const wave = (1 - band / 46) * pw.alpha;
                  const dirY = nd.baseY >= pw.y ? 1 : -1;
                  force += dirY * pw.sign * wave * 4.2 * edgePin;
                  targetEnergy = Math.max(targetEnergy, wave * 0.95);
                }
              }

              nd.vy = (nd.vy + force) * damping;
              nd.y += nd.vy * edgePin;
              nd.energy = p.lerp(
                nd.energy,
                targetEnergy,
                targetEnergy > nd.energy ? 0.25 : 0.065
              );
              if (nd.energy > maxLineEnergy) maxLineEnergy = nd.energy;
            } else {
              nd.y = restY;
              nd.energy = 0;
            }
          }

          // Blend stroke hue smoothly from calm muted ink toward the line's resume palette color on interaction
          const c = palette[line.colorIndex];
          const mix = Math.min(1, 0.35 + maxLineEnergy * 0.65);
          const r = p.lerp(muted.r, c.r, mix);
          const g = p.lerp(muted.g, c.g, mix);
          const b = p.lerp(muted.b, c.b, mix);

          // Subtle center-screen quiet envelope so typography always stays effortless to read
          const vNorm = Math.abs((line.nodes[0].baseY / h) - 0.5) * 2;
          const quietBoost = p.lerp(0.68, 1.0, vNorm);
          const alpha =
            Math.min(0.68, line.baseAlpha * quietBoost + maxLineEnergy * 0.38) *
            255;
          const weight = line.baseWeight + maxLineEnergy * 1.15;

          // Draw smooth continuous curve using p5 v2 spline vertices (ends: INCLUDE passes through every node)
          p.stroke(r, g, b, alpha);
          p.strokeWeight(weight);

          p.beginShape();
          for (let s = 0; s < nCount; s++) {
            p.splineVertex(nodes[s].x, nodes[s].y);
          }
          p.endShape();
        }
      };

      const updatePlucks = () => {
        for (let i = plucks.length - 1; i >= 0; i--) {
          const pw = plucks[i];
          pw.radius += 9.5;
          pw.alpha *= 0.94;
          if (pw.alpha < 0.02 || pw.radius >= pw.maxRadius) {
            plucks.splice(i, 1);
          }
        }
      };

      p.setup = () => {
        p.randomSeed(seed);
        p.noiseSeed(seed);
        p.pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
        const canvas = p.createCanvas(window.innerWidth, window.innerHeight);
        canvas.style("display", "block");
        buildLines(p.width, p.height);

        if (reducedMotion) {
          p.clear();
          drawLines(p.width, p.height, false);
          p.noLoop();
        }
      };

      p.draw = () => {
        time += 0.012;

        pointer.vx = (pointer.x - pointer.prevX) * 0.5;
        pointer.vy = (pointer.y - pointer.prevY) * 0.5;
        pointer.prevX = pointer.x;
        pointer.prevY = pointer.y;

        const currScroll = window.scrollY;
        const deltaScroll = p.constrain(currScroll - lastScrollY, -40, 40);
        lastScrollY = currScroll;
        scrollVel = p.lerp(scrollVel, deltaScroll, 0.22);

        updatePlucks();
        p.clear();
        drawLines(p.width, p.height, true);
      };

      p.windowResized = () => {
        p.resizeCanvas(window.innerWidth, window.innerHeight);
        buildLines(p.width, p.height);
        if (reducedMotion) {
          p.clear();
          drawLines(p.width, p.height, false);
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      };

      const onPointerLeave = () => {
        pointer.active = false;
      };

      // Click sends an elastic pluck wave across the magnetic lines & flips attract/repel mode
      const onClick = (e: MouseEvent) => {
        if (reducedMotion) return;
        const target = e.target as HTMLElement | null;
        if (
          target &&
          target.closest(
            "a, button, input, textarea, select, label, [role='button'], [role='dialog']"
          )
        ) {
          return;
        }
        magnetMode *= -1;
        plucks.push({
          x: e.clientX,
          y: e.clientY,
          radius: 8,
          maxRadius: Math.max(
            320,
            Math.min(680, Math.hypot(p.width, p.height) * 0.52)
          ),
          alpha: 1,
          sign: magnetMode,
        });
      };

      const onVisibilityChange = () => {
        if (reducedMotion) return;
        if (document.hidden) {
          p.noLoop();
        } else {
          p.loop();
        }
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("pointerleave", onPointerLeave, {
        passive: true,
      });
      window.addEventListener("click", onClick);
      document.addEventListener("visibilitychange", onVisibilityChange);

      const originalRemove = p.remove.bind(p);
      p.remove = () => {
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerleave", onPointerLeave);
        window.removeEventListener("click", onClick);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        originalRemove();
      };
    };

    const instance = new p5(sketch, container);

    return () => {
      instance.remove();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
    />
  );
}
