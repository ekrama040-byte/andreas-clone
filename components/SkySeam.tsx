"use client";

import { useEffect, useRef, useState } from "react";
import { buildSeam, paintSky } from "@/lib/skyEngine";
import { useSkyTheme } from "@/components/SkyThemeContext";

const TARGET_FPS = 24;

export function SkySeam({
  rows = 8,
  cell = 22,
  solidRows = 2,
  drift = 90,
}: {
  rows?: number;
  cell?: number;
  solidRows?: number;
  drift?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { palette, seed } = useSkyTheme();
  const [width, setWidth] = useState(0);
  const originRef = useRef(0);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !width) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const height = rows * cell;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const colors = { deep: palette.deep, mid: palette.mid, pale: palette.pale };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderFrame = (shift: number) => {
      const field = buildSeam(width, rows, cell, seed + 41, solidRows, shift);
      paintSky(ctx, field, colors, 1, dpr, cell, false);
    };

    if (drift <= 0 || reduced) {
      renderFrame(0);
      return;
    }

    if (!originRef.current) originRef.current = performance.now();
    const pxPerSec = width / Math.max(drift, 1);

    let visible = true;
    let rafId = 0;
    let lastDraw = -Infinity;

    const loop = (now: number) => {
      rafId = 0;
      if (!visible) return;
      rafId = requestAnimationFrame(loop);

      if (now - lastDraw < 1000 / TARGET_FPS) return;
      lastDraw = now;
      const shift = ((now - originRef.current) / 1000) * pxPerSec;
      renderFrame(shift);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !rafId) rafId = requestAnimationFrame(loop);
    });
    io.observe(canvas);

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [width, rows, cell, solidRows, drift, palette, seed]);

  return (
    <div
      className="relative z-20 w-full overflow-hidden"
      style={{ backgroundColor: palette.deep }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ height: `${rows * cell}px` }}
        className="pointer-events-none block w-full [image-rendering:pixelated]"
      />
    </div>
  );
}