import { useEffect, useRef, useState } from "react";

interface PaletteRGB {
  r: number;
  g: number;
  b: number;
}

interface RibbonParticle {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  colorIndex: number;
  width: number;
  speed: number;
  seedOffset: number;
  trail: Array<{ x: number; y: number }>;
}

interface ClickRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  colorIndex: number;
}

interface DraftNode {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  energy: number;
  colorIndex: number;
}

// Deterministic Mulberry32 PRNG for reproducible seeded generative compositions
function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Seeded 2D smooth gradient noise for fluid, organic vector currents
function createNoise2D(seed: number) {
  const rng = createRng(seed ^ 0x9e3779b9);
  const perm = new Uint8Array(512);
  const base = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [base[i], base[j]] = [base[j], base[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = base[i & 255];

  const grads: ReadonlyArray<readonly [number, number]> = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [Math.SQRT1_2, Math.SQRT1_2],
    [-Math.SQRT1_2, Math.SQRT1_2],
    [Math.SQRT1_2, -Math.SQRT1_2],
    [-Math.SQRT1_2, -Math.SQRT1_2],
  ];

  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const dot = (g: readonly [number, number], x: number, y: number) =>
    g[0] * x + g[1] * y;

  return (x: number, y: number) => {
    const xi = Math.floor(x) & 255;
    const yi = Math.floor(y) & 255;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = fade(xf);
    const v = fade(yf);

    const g00 = grads[perm[perm[xi] + yi] & 7];
    const g10 = grads[perm[perm[xi + 1] + yi] & 7];
    const g01 = grads[perm[perm[xi] + yi + 1] & 7];
    const g11 = grads[perm[perm[xi + 1] + yi + 1] & 7];

    const n00 = dot(g00, xf, yf);
    const n10 = dot(g10, xf - 1, yf);
    const n01 = dot(g01, xf, yf - 1);
    const n11 = dot(g11, xf - 1, yf - 1);

    return lerp(lerp(n00, n10, u), lerp(n01, n11, u), v);
  };
}

// Parse any CSS hex variable (e.g., #ff6a00) into RGB channels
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

function readPaletteFromCSS(): PaletteRGB[] {
  const styles = getComputedStyle(document.documentElement);
  const vars = [
    "--color-orange",
    "--color-purple",
    "--color-green",
    "--color-blue",
    "--color-pink",
  ];
  return vars.map((name) => parseCssColor(styles.getPropertyValue(name)));
}

const DEFAULT_SEED = 2026;
const GRID_STEP = 42; // Matches .studio-paper-bg drafting dot grid spacing in index.css
const MAX_TRAIL = 26;

export default function BackgroundArtCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [seed, setSeed] = useState(DEFAULT_SEED);
  const [rippleCount, setRippleCount] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = readPaletteFromCSS();
    const ink = parseCssColor(
      getComputedStyle(document.documentElement).getPropertyValue(
        "--color-foreground"
      )
    );
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const rng = createRng(seed);
    const noise = createNoise2D(seed);

    let particles: RibbonParticle[] = [];
    let nodes: DraftNode[] = [];
    const ripples: ClickRipple[] = [];
    let nextRippleColor = Math.floor(rng() * palette.length);

    const pointer = {
      x: width * 0.5,
      y: height * 0.5,
      prevX: width * 0.5,
      prevY: height * 0.5,
      vx: 0,
      vy: 0,
      active: false,
    };

    const spawnParticle = (initialSpread = false): RibbonParticle => {
      // Favor open perimeter regions so centered content stays calm & readable
      let x = rng() * width;
      let y = rng() * height;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const rx = Math.max(180, width * 0.24);
      const ry = Math.max(120, height * 0.22);

      if (initialSpread) {
        const norm =
          Math.pow((x - cx) / rx, 2) + Math.pow((y - cy) / ry, 2);
        if (norm < 1.15) {
          const ang = rng() * Math.PI * 2;
          const dist = 1.2 + rng() * 0.9;
          x = cx + Math.cos(ang) * rx * dist;
          y = cy + Math.sin(ang) * ry * dist;
        }
      } else {
        const edge = rng();
        if (edge < 0.25) {
          x = rng() * width * 0.28;
          y = rng() * height;
        } else if (edge < 0.5) {
          x = width - rng() * width * 0.28;
          y = rng() * height;
        } else if (edge < 0.75) {
          x = rng() * width;
          y = rng() * height * 0.24;
        } else {
          x = rng() * width;
          y = height - rng() * height * 0.24;
        }
      }

      const maxLife = 130 + Math.floor(rng() * 140);
      return {
        x,
        y,
        prevX: x,
        prevY: y,
        vx: 0,
        vy: 0,
        life: initialSpread ? Math.floor(rng() * maxLife * 0.5) : 0,
        maxLife,
        colorIndex: Math.floor(rng() * palette.length),
        width: 1.15 + rng() * 1.1,
        speed: 1.05 + rng() * 0.75,
        seedOffset: rng() * 100,
        trail: [{ x, y }],
      };
    };

    const buildScene = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? 22 : width < 1024 ? 32 : 42;
      particles = Array.from({ length: count }, () => spawnParticle(true));

      // Align subtle interactive nodes directly onto the 42px studio dot grid
      nodes = [];
      const offsetX = 21;
      const offsetY = 21;
      for (let gx = offsetX; gx < width; gx += GRID_STEP) {
        for (let gy = offsetY; gy < height; gy += GRID_STEP) {
          nodes.push({
            x: gx,
            y: gy,
            baseX: gx,
            baseY: gy,
            vx: 0,
            vy: 0,
            energy: 0,
            colorIndex:
              Math.floor(
                (Math.abs(noise(gx * 0.008, gy * 0.008)) + 0.5) * palette.length
              ) % palette.length,
          });
        }
      }
    };

    buildScene();

    // Static harmonious frame for prefers-reduced-motion users
    const renderStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const scale = 0.0028;
      for (const p of particles) {
        let sx = p.x;
        let sy = p.y;
        const c = palette[p.colorIndex];
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        for (let step = 0; step < 34; step++) {
          const ang = noise(sx * scale, sy * scale) * Math.PI * 2.8;
          sx += Math.cos(ang) * 4.5;
          sy += Math.sin(ang) * 4.5;
          ctx.lineTo(sx, sy);
        }
        ctx.strokeStyle = `rgba(${c.r}, ${c.g}, ${c.b}, 0.18)`;
        ctx.lineWidth = p.width;
        ctx.lineCap = "round";
        ctx.stroke();
      }
    };

    if (reducedMotion) {
      renderStaticFrame();
      const onResize = () => {
        buildScene();
        renderStaticFrame();
      };
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }

    // Track pointer & click ripples globally across the whole app
    const handlePointerMove = (e: PointerEvent) => {
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.vx = (e.clientX - pointer.prevX) * 0.45;
      pointer.vy = (e.clientY - pointer.prevY) * 0.45;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        target.closest(
          "a, button, input, textarea, select, label, [role='button'], [role='dialog']"
        )
      ) {
        return;
      }

      const x = e.clientX;
      const y = e.clientY;
      const maxRadius = Math.max(
        190,
        Math.min(340, Math.hypot(width, height) * 0.24)
      );
      const colorIndex = nextRippleColor % palette.length;
      nextRippleColor += 1;

      ripples.push({
        x,
        y,
        radius: 10,
        maxRadius,
        alpha: 0.65,
        colorIndex,
      });
      setRippleCount((c) => c + 1);

      for (const p of particles) {
        const dx = p.x - x;
        const dy = p.y - y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < maxRadius * 0.9) {
          const force = (1 - dist / (maxRadius * 0.9)) * 4.2;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
          p.colorIndex = colorIndex;
        }
      }

      for (const node of nodes) {
        const dx = node.baseX - x;
        const dy = node.baseY - y;
        const dist = Math.hypot(dx, dy);
        if (dist < maxRadius * 0.75) {
          const boost = 1 - dist / (maxRadius * 0.75);
          node.energy = Math.min(1, node.energy + boost * 0.95);
          node.colorIndex = colorIndex;
          if (dist > 1) {
            node.vx += (dx / dist) * boost * 4.5;
            node.vy += (dy / dist) * boost * 4.5;
          }
        }
      }
    };

    let isTabVisible = !document.hidden;
    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    document.addEventListener("pointerleave", handlePointerLeave, {
      passive: true,
    });
    window.addEventListener("click", handleClick);
    window.addEventListener("resize", buildScene);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    let time = 0;
    let rafId = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!isTabVisible) return;

      time += 0.0038;
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const quietRx = Math.max(170, width * 0.25);
      const quietRy = Math.max(115, height * 0.23);
      const noiseScale = 0.0026;
      const pointerRadius = width < 640 ? 110 : 165;

      // 1. Update & render subtle interactive drafting grid nodes near pointer / ripples
      pointer.vx *= 0.88;
      pointer.vy *= 0.88;

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        if (pointer.active) {
          const dx = node.baseX - pointer.x;
          const dy = node.baseY - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < pointerRadius && dist > 1) {
            const influence = 1 - dist / pointerRadius;
            node.energy = Math.max(node.energy, influence * 0.9);
            const push = influence * influence * 1.45;
            node.vx += (dx / dist) * push + pointer.vx * influence * 0.14;
            node.vy += (dy / dist) * push + pointer.vy * influence * 0.14;
          }
        }

        node.vx += (node.baseX - node.x) * 0.12;
        node.vy += (node.baseY - node.y) * 0.12;
        node.vx *= 0.78;
        node.vy *= 0.78;
        node.x += node.vx;
        node.y += node.vy;
        node.energy *= 0.93;

        if (node.energy > 0.04) {
          const c = palette[node.colorIndex];
          const r = 1.6 + node.energy * 3.2;
          ctx.beginPath();
          ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${(node.energy * 0.38).toFixed(3)})`;
          ctx.fill();
        }
      }

      // 2. Subtle hairline connector web between closest energized dots near cursor
      if (pointer.active) {
        const activeNodes: DraftNode[] = [];
        for (let i = 0; i < nodes.length; i++) {
          if (nodes[i].energy > 0.24) activeNodes.push(nodes[i]);
        }
        const maxLinkDist = GRID_STEP * 1.62;
        for (let i = 0; i < activeNodes.length; i++) {
          const a = activeNodes[i];
          for (let j = i + 1; j < activeNodes.length; j++) {
            const b = activeNodes[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < maxLinkDist) {
              const alpha =
                Math.min(a.energy, b.energy) * (1 - dist / maxLinkDist) * 0.24;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.strokeStyle = `rgba(${ink.r}, ${ink.g}, ${ink.b}, ${alpha.toFixed(3)})`;
              ctx.lineWidth = 0.85;
              ctx.stroke();
            }
          }
        }
      }

      // 3. Click-triggered concentric drafted ripple rings
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radius += (rp.maxRadius - rp.radius) * 0.068 + 1.8;
        rp.alpha *= 0.945;

        if (rp.alpha < 0.02 || rp.radius >= rp.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }

        const c = palette[rp.colorIndex];
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        if (rp.radius > 24) {
          ctx.save();
          ctx.setLineDash([4, 6]);
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.radius * 0.78, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${(rp.alpha * 0.45).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }
      }

      // 4. Organic flow-field ink ribbons parting smoothly around the viewport center quiet zone
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.prevX = p.x;
        p.prevY = p.y;
        p.life += 1;

        const n = noise(
          p.x * noiseScale + time * 0.85,
          p.y * noiseScale + p.seedOffset * 0.01 - time * 0.4
        );
        const angle = n * Math.PI * 2.8;
        p.vx += (Math.cos(angle) * p.speed - p.vx) * 0.11;
        p.vy += (Math.sin(angle) * p.speed - p.vy) * 0.11;

        const qdx = (p.x - cx) / quietRx;
        const qdy = (p.y - cy) / quietRy;
        const qDist = Math.hypot(qdx, qdy);
        if (qDist < 1.32 && qDist > 0.01) {
          const push = (1.32 - qDist) * 0.24;
          p.vx += (qdx / qDist) * push - (qdy / qDist) * push * 0.35;
          p.vy += (qdy / qDist) * push + (qdx / qDist) * push * 0.35;
        }

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < pointerRadius * 1.15 && dist > 1) {
            const f = (1 - dist / (pointerRadius * 1.15)) * 0.55;
            p.vx +=
              (-dy / dist) * f * 0.8 +
              (dx / dist) * f * 0.45 +
              pointer.vx * f * 0.18;
            p.vy +=
              (dx / dist) * f * 0.8 +
              (dy / dist) * f * 0.45 +
              pointer.vy * f * 0.18;
          }
        }

        p.x += p.vx;
        p.y += p.vy;

        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > MAX_TRAIL) {
          p.trail.shift();
        }

        const lifeT = p.life / p.maxLife;
        const lifeFade =
          lifeT < 0.16
            ? lifeT / 0.16
            : lifeT > 0.78
              ? (1 - lifeT) / 0.22
              : 1;
        const centerFade = Math.min(1, Math.max(0.18, (qDist - 0.65) / 0.7));
        const baseAlpha = lifeFade * centerFade * 0.28;

        if (p.trail.length > 2 && baseAlpha > 0.01) {
          const c = palette[p.colorIndex];
          ctx.lineCap = "round";
          ctx.lineJoin = "round";

          for (let s = 1; s < p.trail.length; s++) {
            const ratio = s / p.trail.length;
            const segAlpha = baseAlpha * ratio * ratio;
            ctx.beginPath();
            ctx.moveTo(p.trail[s - 1].x, p.trail[s - 1].y);
            ctx.lineTo(p.trail[s].x, p.trail[s].y);
            ctx.strokeStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${segAlpha.toFixed(3)})`;
            ctx.lineWidth = p.width * (0.45 + ratio * 0.65);
            ctx.stroke();
          }

          const head = p.trail[p.trail.length - 1];
          ctx.beginPath();
          ctx.arc(head.x, head.y, p.width * 1.15, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${(baseAlpha * 1.45).toFixed(3)})`;
          ctx.fill();
        }

        const margin = 48;
        if (
          p.life >= p.maxLife ||
          p.x < -margin ||
          p.x > width + margin ||
          p.y < -margin ||
          p.y > height + margin
        ) {
          particles[i] = spawnParticle(false);
        }
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", buildScene);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("click", handleClick);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [seed]);

  const shuffleSeed = () => {
    setSeed((prev) => {
      const next = Math.floor(1000 + Math.random() * 8999);
      return next === prev ? next + 1 : next;
    });
  };

  return (
    <>
      {/* Full-App Fixed Interactive Algorithmic Art Canvas */}
      <div
        ref={containerRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      >
        <canvas ref={canvasRef} className="block w-full h-full" />
      </div>

      {/* Subtle Floating Seed Controls Stamp (bottom-right across the app) */}
      <div
        data-bg-art-controls
        className="pointer-events-auto fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-30 flex items-center gap-2 rounded-full border border-card-border/90 bg-card/75 backdrop-blur-sm px-3 py-1.5 shadow-sm select-none"
      >
        <span className="font-body text-[10px] sm:text-[10.5px] font-bold tracking-[0.14em] uppercase text-muted tabular-nums">
          Seed #{seed}
        </span>
        <span aria-hidden="true" className="h-3 w-px bg-card-border" />
        <button
          type="button"
          onClick={shuffleSeed}
          className="font-rubik text-[10.5px] sm:text-[11px] font-semibold tracking-tight text-foreground/80 hover:text-pink transition-colors cursor-pointer focus-visible:outline-none"
          aria-label="Generate a new algorithmic art seed"
        >
          New Pattern
        </button>
        {rippleCount > 0 && (
          <span
            aria-hidden="true"
            className="hidden md:inline-block w-1.5 h-1.5 rounded-full bg-pink/70"
          />
        )}
      </div>
    </>
  );
}
