"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "./Navbar";

// Lighter, airier sky-blue palette matching video_1.mp4
const SKY_PALETTE = [
  "#38B6FF",
  "#5CC6FF",
  "#85D6FF",
  "#ADE4FF",
  "#D3F1FF",
  "#EEF9FF",
];

interface PixelParticle {
  // Starting position in State 1 (corner/edge border)
  startX: number;
  startY: number;
  // Midpoint position in State 1.5 (large center 9x9 cloud square)
  midX: number;
  midY: number;
  // Final position in State 2 (inline small tile between Design & Engineer)
  endX: number;
  endY: number;
  // Animation & noise properties
  delay: number;
  noiseSeed: number;
  isStray: boolean;
  isTileMember: boolean;
}

// Lightweight deterministic 2D value noise for drifting clouds
function hash2D(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

export function PixelSkyHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tileAnchorRef = useRef<HTMLSpanElement>(null);

  // Scroll progress across the 220vh sticky hero wrapper (0 -> 1)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const progressRef = useRef(0);
  const [phase, setPhase] = useState<"vision" | "morphing" | "growth">("vision");
  const [textFadeProgress, setTextFadeProgress] = useState(0);
  const [growthReveal, setGrowthReveal] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    progressRef.current = latest;

    if (latest < 0.28) {
      setPhase("vision");
    } else if (latest < 0.72) {
      setPhase("morphing");
    } else {
      setPhase("growth");
    }

    // 0.0 -> 0.25 fades out "Designer who ships with vision"
    setTextFadeProgress(clamp01(latest / 0.25));
    // 0.72 -> 0.94 reveals "Design [tile] Engineer / who ships growth"
    setGrowthReveal(clamp01((latest - 0.72) / 0.22));
  });

  // Allow clicking the hero to smoothly scroll between State 1 and State 2
  const toggleHeroState = () => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const scrollableDistance = containerRef.current.offsetHeight - window.innerHeight;
    const targetScroll =
      progressRef.current < 0.5
        ? window.scrollY + rect.top + scrollableDistance * 0.98
        : window.scrollY + rect.top;

    window.scrollTo({ top: targetScroll, behavior: "smooth" });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId = 0;
    let particles: PixelParticle[] = [];
    let cellSize = 26;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const buildParticles = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cellSize = width < 640 ? 20 : 26;
      const cols = Math.ceil(width / cellSize);
      const rows = Math.ceil(height / cellSize);

      // Center large square dimensions (State 1.5 at ~0:09.5)
      const midGridCount = 9;
      const midCell = width < 640 ? 22 : 27;
      const midSize = midGridCount * midCell;
      const midOriginX = (width - midSize) / 2;
      const midOriginY = height * 0.43 - midSize / 2;

      // Measure the exact inline anchor for State 2 ("Design [tile] Engineer")
      let tileRect = {
        left: width / 2 - 44,
        top: height * 0.34,
        width: 88,
        height: 88,
      };
      if (tileAnchorRef.current) {
        const r = tileAnchorRef.current.getBoundingClientRect();
        if (r.width > 0) {
          tileRect = {
            left: r.left,
            top: r.top,
            width: r.width,
            height: r.height,
          };
        }
      }

      const endGridCount = 9;
      const endCell = tileRect.width / endGridCount;

      const nextParticles: PixelParticle[] = [];
      let tileIndex = 0;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * cellSize;
          const y = r * cellSize;
          const nx = c / cols;
          const ny = r / rows;

          // Carve out the exact corner & top-edge silhouette from video_1.mp4:
          // - Top edge wavy sky band
          // - Heavy top-left & top-right corners
          // - Heavy bottom-left & bottom-right corners
          // - Wide open white center behind the typography
          const topWave = 0.14 + 0.05 * Math.sin(nx * Math.PI * 3.2) + 0.04 * hash2D(c, r);
          const isTopBand = ny < topWave;
          const isTopLeft = nx < 0.22 && ny < 0.24 - nx * 0.6;
          const isTopRight = nx > 0.78 && ny < 0.24 - (1 - nx) * 0.6;
          const isBottomLeft = nx < 0.26 && ny > 0.66 + nx * 0.85;
          const isBottomRight = nx > 0.74 && ny > 0.66 + (1 - nx) * 0.85;
          const isBottomStrip = ny > 0.89 && hash2D(c * 1.7, r * 2.3) > 0.35;

          if (
            isTopBand ||
            isTopLeft ||
            isTopRight ||
            isBottomLeft ||
            isBottomRight ||
            isBottomStrip
          ) {
            const slot = tileIndex % (midGridCount * midGridCount);
            const tr = Math.floor(slot / midGridCount);
            const tc = slot % midGridCount;

            const isTileMember = tileIndex < midGridCount * midGridCount;
            const isStray = !isTileMember && tileIndex % 11 === 0;
            tileIndex++;

            nextParticles.push({
              startX: x,
              startY: y,
              midX: midOriginX + tc * midCell,
              midY: midOriginY + tr * midCell,
              endX: tileRect.left + tc * endCell,
              endY: tileRect.top + tr * endCell,
              delay: isStray ? 0.14 + hash2D(c, r) * 0.16 : hash2D(c, r) * 0.18,
              noiseSeed: hash2D(c + 13, r + 29) * 10,
              isStray,
              isTileMember,
            });
          }
        }
      }

      // Guarantee the 9x9 center cloud tile is always 100% populated
      while (tileIndex < midGridCount * midGridCount) {
        const slot = tileIndex;
        const tr = Math.floor(slot / midGridCount);
        const tc = slot % midGridCount;
        tileIndex++;
        nextParticles.push({
          startX: tc % 2 === 0 ? 0 : width - cellSize,
          startY: 0,
          midX: midOriginX + tc * midCell,
          midY: midOriginY + tr * midCell,
          endX: tileRect.left + tc * endCell,
          endY: tileRect.top + tr * endCell,
          delay: hash2D(tc, tr) * 0.15,
          noiseSeed: hash2D(tc + 7, tr + 3) * 10,
          isStray: false,
          isTileMember: true,
        });
      }

      particles = nextParticles;
    };

    buildParticles();
    window.addEventListener("resize", buildParticles);

    const render = (timeMs: number) => {
      const t = timeMs * 0.00055;
      const p = progressRef.current;

      ctx.clearRect(0, 0, width, height);

      // Phase 1 (0.12 -> 0.62): Converge from corners into center 9x9 square
      const convergeBase = clamp01((p - 0.12) / 0.5);
      // Phase 2 (0.62 -> 0.90): Shrink center 9x9 square into inline tile
      const shrinkT = easeInOutCubic(clamp01((p - 0.62) / 0.28));

      const midCell = width < 640 ? 22 : 27;
      const endCell =
        tileAnchorRef.current && tileAnchorRef.current.offsetWidth > 0
          ? tileAnchorRef.current.offsetWidth / 9
          : 9.8;

      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];

        // Staggered convergence per particle
        const localConverge = easeInOutCubic(
          clamp01((convergeBase - pt.delay) / (1 - pt.delay))
        );

        // Non-tile particles fade out cleanly as they merge into the center cloud
        let alpha = 1;
        if (!pt.isTileMember) {
          alpha = 1 - clamp01((localConverge - 0.55) / 0.45);
          if (alpha <= 0.01) continue;
        }

        // Interpolate position: corner -> center square -> inline badge
        const cx = pt.startX + (pt.midX - pt.startX) * localConverge;
        const cy = pt.startY + (pt.midY - pt.startY) * localConverge;

        const finalX = cx + (pt.endX - cx) * shrinkT;
        const finalY = cy + (pt.endY - cy) * shrinkT;

        // Interpolate pixel square size
        const sizePhase1 = cellSize + (midCell - cellSize) * localConverge;
        const size = sizePhase1 + (endCell - sizePhase1) * shrinkT;

        // Live drifting cloud shade
        const cloudVal = smoothNoise(
          pt.midX * 0.015 + t * 0.8 + pt.noiseSeed * 0.08,
          pt.midY * 0.015 - t * 0.35
        );

        // Subtle cloud cutout inside the square (white cloud puffs!)
        if (p > 0.45 && pt.isTileMember && cloudVal > 0.78) {
          ctx.fillStyle = `rgba(244, 250, 255, ${alpha})`;
        } else {
          const colorIdx = Math.min(
            SKY_PALETTE.length - 1,
            Math.floor(cloudVal * SKY_PALETTE.length)
          );
          ctx.globalAlpha = alpha;
          ctx.fillStyle = SKY_PALETTE[colorIdx];
        }

        ctx.fillRect(
          Math.floor(finalX),
          Math.floor(finalY),
          Math.ceil(size + 0.5),
          Math.ceil(size + 0.5)
        );
        ctx.globalAlpha = 1;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", buildParticles);
    };
  }, []);

  // Word-by-word stagger opacity for "Designer who / ships with vision"
  const visionWordsLine1 = ["Designer", "who"];
  const visionWordsLine2 = ["ships", "with", "vision"];

  return (
    <>
     <Navbar visible={textFadeProgress < 0.35 || growthReveal > 0.92} />
      {/* 220vh scroll runway gives the exact smooth corner-to-corner morph */}
      <section ref={containerRef} className="relative h-[220vh] w-full bg-white">
        <div
          onClick={toggleHeroState}
          title="Scroll or click to trigger transition"
          className="sticky top-0 flex h-screen w-full cursor-pointer flex-col items-center justify-center overflow-hidden bg-white"
        >
          {/* Full-viewport Pixel Sky Canvas */}
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 z-10"
          />

          {/* Centered Hero Typography */}
          <div className="relative z-20 -mt-12 flex w-full max-w-5xl flex-col items-center px-6 text-center">
            <div className="relative flex min-h-[180px] w-full items-center justify-center sm:min-h-[240px]">
              {/* STATE 1 HEADLINE: "Designer who / ships with vision" */}
              <h1
                aria-hidden={phase === "growth"}
                className="font-serif text-[clamp(3.4rem,8.4vw,7.4rem)] italic leading-[0.95] tracking-[-0.025em] text-[#0d0d0d] select-none"
              >
                <span className="block">
                  {visionWordsLine1.map((word, idx) => {
                    const wordOpacity =
                      1 - clamp01((textFadeProgress - idx * 0.14) / 0.45);
                    return (
                      <span
                        key={word}
                        style={{ opacity: wordOpacity }}
                        className="inline-block mr-[0.22em] last:mr-0 transition-opacity duration-75"
                      >
                        {word}
                      </span>
                    );
                  })}
                </span>
                <span className="block">
                  {visionWordsLine2.map((word, idx) => {
                    const wordOpacity =
                      1 - clamp01((textFadeProgress - (idx + 2) * 0.14) / 0.45);
                    return (
                      <span
                        key={word}
                        style={{ opacity: wordOpacity }}
                        className="inline-block mr-[0.22em] last:mr-0 transition-opacity duration-75"
                      >
                        {word}
                      </span>
                    );
                  })}
                </span>
              </h1>

              {/* STATE 2 HEADLINE: "Design [pixel tile] Engineer / who ships growth" */}
              <h1
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center font-serif text-[clamp(3.4rem,8.4vw,7.4rem)] italic leading-[0.95] tracking-[-0.025em] text-[#0d0d0d] select-none"
              >
                <span className="flex items-center justify-center gap-[0.18em]">
                  <motion.span
                    style={{
                      opacity: growthReveal,
                      x: (1 - growthReveal) * 18,
                    }}
                  >
                    Design
                  </motion.span>

                  {/* Invisible anchor that tells the canvas where to park the 9x9 tile */}
                  <span
                    ref={tileAnchorRef}
                    className="inline-block h-[0.78em] w-[0.78em] shrink-0 align-middle"
                  />

                  <motion.span
                    style={{
                      opacity: growthReveal,
                      x: (1 - growthReveal) * -18,
                    }}
                  >
                    Engineer
                  </motion.span>
                </span>
                <motion.span
                  style={{
                    opacity: growthReveal,
                    y: (1 - growthReveal) * 16,
                  }}
                  className="block"
                >
                  who ships growth
                </motion.span>
              </h1>
            </div>

            {/* Persistent Subtitle */}
            <p className="mt-7 max-w-[540px] font-sans text-[15px] leading-[1.6] tracking-[-0.01em] text-[#525252] sm:text-[17px]">
              I&apos;m Andreas, making precise, joyful interfaces and the tools
              to build them, from first sketch to production so that your team
              ships and your business grows.
            </p>
          </div>

          {/* Bottom Peek of the Work Section (Matches bottom 10% of video_1.mp4) */}
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 mx-auto flex max-w-[1280px] translate-y-[42%] items-end gap-5 px-6 sm:px-10">
            {/* Left Peek Card: Cheval / Design Studio */}
            <div className="relative h-36 flex-1 rounded-t-3xl border border-black/[0.06] bg-[#f6f8fb] p-5 shadow-[0_-8px_30px_rgba(0,0,0,0.04)]">
              <div className="flex items-center gap-2 text-[11px] font-medium text-neutral-400">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0088ff]/30" />
                <span>Design Studio</span>
                <span className="ml-2 rounded-full bg-white px-2.5 py-0.5 text-neutral-500 shadow-xs">
                  Inbox
                </span>
              </div>
              <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#0d0d0d] text-white">
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </div>

            {/* Right Peek Card: Dark Dotted Visual */}
            <div className="hidden h-36 w-[30%] rounded-t-3xl bg-[#0d0d0d] p-5 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] md:block">
              <div className="mx-auto h-20 w-20 rounded-full border border-dashed border-white/30 bg-[radial-gradient(circle,rgba(255,255,255,0.28)_1px,transparent_1px)] [background-size:6px_6px]" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}