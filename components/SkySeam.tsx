"use client";

import { useEffect, useRef } from "react";

const DEEP = "#00A3FF";
const MID = "#7CD0FF";
const PALE = "#FFFFFF";

function makeDitherPattern(
  ctx: CanvasRenderingContext2D,
  c1: string,
  c2: string,
  px = 4
) {
  const tile = document.createElement("canvas");
  tile.width = px * 2;
  tile.height = px * 2;
  const tctx = tile.getContext("2d")!;
  tctx.fillStyle = c1;
  tctx.fillRect(0, 0, px * 2, px * 2);
  tctx.fillStyle = c2;
  tctx.fillRect(0, 0, px, px);
  tctx.fillRect(px, px, px, px);
  return ctx.createPattern(tile, "repeat")!;
}

function hash2D(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function SkySeam() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const height = 176;
    const cell = 22;
    const tickMs = 340; // Calm stepped cadence
    let lastTick = -1;

    // 5-tone palette: solid deep -> dither deep/mid -> solid mid -> dither mid/white -> solid white
    const tones: Array<string | CanvasPattern> = [
      DEEP,
      makeDitherPattern(ctx, DEEP, MID, 4),
      MID,
      makeDitherPattern(ctx, MID, PALE, 4),
      PALE,
    ];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastTick = -1;
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = (step: number) => {
      const w = window.innerWidth;
      const cols = Math.ceil(w / cell) + 1;
      const rows = Math.ceil(height / cell);

      // Slow horizontal wind drift across the fixed pixel grid
      const windOffset = step * 0.18;

      ctx.fillStyle = DEEP;
      ctx.fillRect(0, 0, w, height);

      for (let c = 0; c < cols; c++) {
        // Horizontal-moving cloud ridge sampled on fixed grid columns
        const wx = c + windOffset;
        const ridge =
          3.4 +
          Math.sin(wx * 0.28) * 1.1 +
          Math.cos(wx * 0.62 + 1.2) * 0.55;

        for (let r = 0; r < rows; r++) {
          const x = c * cell;
          const y = r * cell;

          // Per-cell appear/disappear shimmer
          const phase = hash2D(c * 1.7, r * 2.3) * Math.PI * 2;
          const speed = 0.12 + hash2D(c * 3.1, r * 1.9) * 0.14;
          const pulse = Math.sin(step * speed + phase);

          const distBelowRidge = r - ridge + pulse * 0.65;

          let toneIdx = 0;
          if (distBelowRidge >= 1.25) {
            toneIdx = 4; // Solid white cloud body
          } else if (distBelowRidge >= 0.45) {
            toneIdx = 3; // Light-blue / white dither
          } else if (distBelowRidge >= -0.3) {
            toneIdx = 2; // Solid light-blue
          } else if (distBelowRidge >= -1.05) {
            toneIdx = 1; // Deep-blue / light-blue dither
          } else if (distBelowRidge >= -1.75 && pulse > 0.72) {
            // Occasional square popping in & out above the crest
            toneIdx = pulse > 0.88 ? 4 : 2;
          } else {
            continue; // Solid #00A3FF sky
          }

          ctx.fillStyle = tones[toneIdx];
          ctx.fillRect(x, y, cell, cell);
        }
      }
    };

    const render = (now: number) => {
      const step = Math.floor(now / tickMs);
      if (step !== lastTick) {
        lastTick = step;
        draw(step);
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div
      className="relative z-20 w-full overflow-hidden"
      style={{ height: 176, marginBottom: -66 }}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block w-full" />
    </div>
  );
}