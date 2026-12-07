"use client";

import { useEffect, useRef, useState } from "react";
import { buildSky, paintSky, type SkyRect } from "@/lib/skyEngine";
import { useSkyTheme } from "@/components/SkyThemeContext";

interface SkyCanvasProps {
  cell?: number;
  drift?: number; // seconds to cross full width (0 = static, e.g. 60 = calm drift)
  clouds?: boolean;
  cover?: number;
  dither?: number;
  seedOffset?: number;
  clear?: SkyRect[];
  skipWhite?: boolean;
  className?: string;
}

const TARGET_FPS = 24;

export function SkyCanvas({
  cell = 34,
  drift = 65,
  clouds = true,
  cover = 0.5,
  dither = 0.5,
  seedOffset = 0,
  clear,
  skipWhite = false,
  className = "",
}: SkyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { palette, seed } = useSkyTheme();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const originRef = useRef<number>(0);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setSize({ w: el.clientWidth, h: el.clientHeight });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const clearKey = JSON.stringify(clear ?? []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !size.w || !size.h) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size.w * dpr);
    canvas.height = Math.round(size.h * dpr);

    const colors = { deep: palette.deep, mid: palette.mid, pale: palette.pale };
    const parsedClear: SkyRect[] = JSON.parse(clearKey);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const activeSeed = seed + seedOffset;

    const renderFrame = (shift: number) => {
      if (!skipWhite) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = colors.mid;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      const field = buildSky({
        width: size.w,
        height: size.h,
        cell,
        seed: activeSeed,
        shift,
        clouds,
        cover,
        dither,
        clear: parsedClear,
      });
      paintSky(ctx, field, colors, 1, dpr, cell, skipWhite);
    };

    if (drift <= 0 || reduced) {
      renderFrame(0);
      return;
    }

    if (!originRef.current) originRef.current = performance.now();
    const pxPerSec = size.w / Math.max(drift, 1);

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
  }, [size.w, size.h, cell, drift, clouds, cover, dither, seed, seedOffset, palette, clearKey, skipWhite]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block h-full w-full [image-rendering:pixelated] ${className}`}
    />
  );
}