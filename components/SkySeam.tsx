"use client";

import { useEffect, useRef } from "react";

const DEEP = "#00A3FF";
const MID = "#7CD0FF";
const PALE = "#FFFFFF";

function makeDitherPattern(
  ctx: CanvasRenderingContext2D,
  c1: string,
  c2: string,
  px = 5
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
    const height = 224; // Taller seam band matching the original scale
    const cell = 34; // Chunkier pixel squares matching andreas.vision
    const tickMs = 320;
    let lastTick = -1;

    const tones: Array<string | CanvasPattern> = [
      DEEP,
      makeDitherPattern(ctx, DEEP, MID, 5),
      MID,
      makeDitherPattern(ctx, MID, PALE, 5),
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
      const cols = Math.ceil(w / cell) + 2;
      const rows = Math.ceil(height / cell);

      // Horizontal wind drift across the fixed grid
      const windOffset = step * 0.2;

      ctx.fillStyle = DEEP;
      ctx.fillRect(0, 0, w, height);

      for (let c = 0; c < cols; c++) {
        const wx = c + windOffset;
        // Deeper, dramatic multi-wave ridge matching the original
        const ridge =
          3.2 +
          Math.sin(wx * 0.34) * 1.35 +
          Math.cos(wx * 0.72 + 0.9) * 0.75 +
          Math.sin(wx * 0.16 - 0.5) * 0.6;

        for (let r = 0; r < rows; r++) {
          const x = c * cell;
          const y = r * cell;

          // Individual cells appear, shift tones, and disappear in turn
          const phase = hash2D(c * 1.9, r * 2.7) * Math.PI * 2;
          const speed = 0.14 + hash2D(c * 3.7, r * 1.3) * 0.16;
          const pulse = Math.sin(step * speed + phase);

          const distBelowRidge = r - ridge + pulse * 0.85;

          let toneIdx = 0;
          if (distBelowRidge >= 1.2) {
            toneIdx = 4; // Solid white below the wave
          } else if (distBelowRidge >= 0.45) {
            toneIdx = 3; // Light-blue / white dither
          } else if (distBelowRidge >= -0.35) {
            toneIdx = 2; // Solid light-blue
          } else if (distBelowRidge >= -1.1) {
            toneIdx = 1; // Deep-blue / light-blue dither
          } else if (distBelowRidge >= -2.1 && pulse > 0.68) {
            // Squares popping in & out above the crest
            toneIdx = pulse > 0.86 ? 4 : 2;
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
      className="relative z-20 w-full overflow-hidden bg-white"
      style={{ height: 224, marginBottom: -72 }}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block w-full" />
    </div>
  );
}