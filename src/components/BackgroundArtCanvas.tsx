import { useEffect, useRef } from "react";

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

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

// Fast deterministic PRNG (Mulberry32) for single load-time seed
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Smooth seeded 2D value-noise substitute for organic harmonic contour drift
function createNoise(seed: number) {
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const hash = (ix: number, iy: number, iz: number) => {
    let h =
      Math.imul(ix, 374761393) ^
      Math.imul(iy, 668265263) ^
      Math.imul(iz, 2147483647) ^
      Math.imul(seed, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  return (x: number, y: number, z: number) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const iz = Math.floor(z);
    const fx = fade(x - ix);
    const fy = fade(y - iy);
    const fz = fade(z - iz);

    const n000 = hash(ix, iy, iz);
    const n100 = hash(ix + 1, iy, iz);
    const n010 = hash(ix, iy + 1, iz);
    const n110 = hash(ix + 1, iy + 1, iz);
    const n001 = hash(ix, iy, iz + 1);
    const n101 = hash(ix + 1, iy, iz + 1);
    const n011 = hash(ix, iy + 1, iz + 1);
    const n111 = hash(ix + 1, iy + 1, iz + 1);

    const nx00 = lerp(n000, n100, fx);
    const nx10 = lerp(n010, n110, fx);
    const nx01 = lerp(n001, n101, fx);
    const nx11 = lerp(n011, n111, fx);

    const nxy0 = lerp(nx00, nx10, fy);
    const nxy1 = lerp(nx01, nx11, fy);

    return lerp(nxy0, nxy1, fz);
  };
}

/**
 * Lightweight zero-dependency 2D Canvas background ("Elastic Flux"):
 * pure, continuous, interactive magnetic lines — zero arrows, needles, or dots.
 *
 * - Draws immediately on first mount with no library startup delay.
 * - Moving the cursor smoothly bends, bows, and magnetically draws/parts nearby
 *   lines while brightening their palette hue and stroke weight.
 * - Clicking open canvas space sends an expanding pluck wave across the lines
 *   and alternates between magnetic attraction and repulsion.
 */
export default function BackgroundArtCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const seed = Math.floor(1000 + Math.random() * 8999);
    const noise3D = createNoise(seed);
    const { palette, muted } = readThemeColors();
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let lines: MagneticLine[] = [];
    const plucks: PluckWave[] = [];
    let time = 0;
    let lastScrollY = window.scrollY;
    let scrollVel = 0;
    let magnetMode = -1; // -1 = attract toward cursor, +1 = repel around cursor
    let rafId = 0;
    let running = false;

    const pointer = {
      x: width * 0.5,
      y: height * 0.5,
      vx: 0,
      vy: 0,
      prevX: width * 0.5,
      prevY: height * 0.5,
      active: false,
    };

    const TWO_PI = Math.PI * 2;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildLines();
    };

    const buildLines = () => {
      const rand = createRng(seed);
      const range = (min: number, max: number) => min + rand() * (max - min);
      lines = [];

      const lineCount = width < 640 ? 16 : width < 1024 ? 22 : 26;
      const segments = width < 640 ? 46 : 72;
      const topPad = height * 0.04;
      const usableH = height - topPad * 2;
      const gap = usableH / Math.max(1, lineCount - 1);
      const startColor = Math.floor(range(0, palette.length));

      for (let i = 0; i < lineCount; i++) {
        const baseY = topPad + i * gap;
        const nodes: FluxNode[] = [];
        for (let s = 0; s <= segments; s++) {
          const x = (s / segments) * width;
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
          phase: range(0, TWO_PI) + i * 0.32,
          amp: range(7, 15),
          freq: range(1.1, 2.2),
          baseAlpha: range(0.11, 0.2),
          baseWeight: range(0.95, 1.35),
        });
      }
    };

    const drawLines = (animate: boolean) => {
      const pullRadius = width < 640 ? 140 : 210;
      const pullStrength = width < 640 ? 42 : 66;
      const springK = 0.055;
      const neighborK = 0.12;
      const damping = 0.83;

      ctx.clearRect(0, 0, width, height);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      for (let li = 0; li < lines.length; li++) {
        const line = lines[li];
        const nodes = line.nodes;
        const nCount = nodes.length;
        let maxLineEnergy = 0;

        for (let s = 0; s < nCount; s++) {
          const nd = nodes[s];
          const nx = nd.x / width;

          const noiseDrift =
            (noise3D(nx * 1.9 + li * 0.18, li * 0.24, time * 0.18) - 0.5) * 34;
          const waveDrift =
            Math.sin(nx * TWO_PI * line.freq + time * 0.55 + line.phase) *
            line.amp;
          const restY = nd.baseY + noiseDrift + waveDrift;

          if (animate) {
            const edgePin = Math.min(1, Math.min(nx, 1 - nx) * 8);
            let force = (restY - nd.y) * springK;

            if (s > 0 && s < nCount - 1) {
              const avgNeighborY = (nodes[s - 1].y + nodes[s + 1].y) * 0.5;
              force += (avgNeighborY - nd.y) * neighborK;
            }

            force += scrollVel * 0.032 * edgePin * Math.sin(nx * Math.PI);

            let targetEnergy = 0;

            if (pointer.active) {
              const dx = nd.x - pointer.x;
              const dy = nd.baseY - pointer.y;
              const dist = Math.hypot(dx, dy);
              if (dist < pullRadius && dist > 1) {
                const falloff = Math.pow(1 - dist / pullRadius, 1.65);
                const dirY = dy === 0 ? 1 : dy / Math.abs(dy);

                const targetPull =
                  magnetMode < 0
                    ? (pointer.y - restY) * falloff * 0.65
                    : dirY * falloff * pullStrength;

                force += targetPull * 0.11 + pointer.vy * falloff * 0.06;
                targetEnergy = Math.max(targetEnergy, falloff);
              }
            }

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
            nd.energy = lerp(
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

        const c = palette[line.colorIndex];
        const mix = Math.min(1, 0.35 + maxLineEnergy * 0.65);
        const r = Math.round(lerp(muted.r, c.r, mix));
        const g = Math.round(lerp(muted.g, c.g, mix));
        const b = Math.round(lerp(muted.b, c.b, mix));

        const vNorm = Math.abs(nodes[0].baseY / height - 0.5) * 2;
        const quietBoost = lerp(0.68, 1.0, vNorm);
        const alpha = Math.min(
          0.68,
          line.baseAlpha * quietBoost + maxLineEnergy * 0.38
        );
        const weight = line.baseWeight + maxLineEnergy * 1.15;

        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.lineWidth = weight;

        // Quadratic midpoint spline keeps curves silky and zero-allocation
        ctx.beginPath();
        ctx.moveTo(nodes[0].x, nodes[0].y);
        for (let s = 1; s < nCount - 1; s++) {
          const xc = (nodes[s].x + nodes[s + 1].x) * 0.5;
          const yc = (nodes[s].y + nodes[s + 1].y) * 0.5;
          ctx.quadraticCurveTo(nodes[s].x, nodes[s].y, xc, yc);
        }
        const last = nodes[nCount - 1];
        ctx.lineTo(last.x, last.y);
        ctx.stroke();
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

    const tick = () => {
      if (!running) return;
      time += 0.012;

      pointer.vx = (pointer.x - pointer.prevX) * 0.5;
      pointer.vy = (pointer.y - pointer.prevY) * 0.5;
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;

      const currScroll = window.scrollY;
      const deltaScroll = clamp(currScroll - lastScrollY, -40, 40);
      lastScrollY = currScroll;
      scrollVel = lerp(scrollVel, deltaScroll, 0.22);

      updatePlucks();
      drawLines(true);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (running || reducedMotion) return;
      running = true;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      running = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onResize = () => {
      resize();
      drawLines(!reducedMotion);
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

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
          Math.min(680, Math.hypot(width, height) * 0.52)
        ),
        alpha: 1,
        sign: magnetMode,
      });
    };

    const onVisibilityChange = () => {
      if (reducedMotion) return;
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    // Draw the initial frame synchronously on mount (zero delay!)
    resize();
    drawLines(false);
    if (!reducedMotion && !document.hidden) {
      startLoop();
    }

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave, {
      passive: true,
    });
    window.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stopLoop();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] block h-full w-full"
    />
  );
}
