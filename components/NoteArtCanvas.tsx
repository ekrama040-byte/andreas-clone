"use client";

import { useEffect, useRef } from "react";
import { NOTE_PALETTES, type NoteScene, type NoteTone } from "@/lib/notesData";

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function hash(x: number, y: number, seed: number) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

export function NoteArtCanvas({
  tone,
  scene,
  seed,
}: {
  tone: NoteTone;
  scene: NoteScene;
  seed: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cols = 48;
    const rows = 48;
    const scale = 6;
    canvas.width = cols * scale;
    canvas.height = rows * scale;

    const pal = NOTE_PALETTES[tone];
    const ramp = [pal.pale, pal.soft, pal.mid, pal.deep];

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const nx = x / cols;
        const ny = y / rows;
        const bayer = BAYER_4X4[y & 3][x & 3] / 16;
        const grain = (hash(x, y, seed) - 0.5) * 0.08;

        let v = 0; // 0 = pale, 1 = deep

        if (scene === "horizon") {
          // Blue mountain peak + calm water reflection + small boat/island
          const ridge =
            0.42 -
            0.22 * Math.exp(-(((nx - 0.48) / 0.26) ** 2)) -
            0.08 * Math.exp(-(((nx - 0.22) / 0.16) ** 2));
          if (ny < ridge) {
            v = ny < 0.14 ? 0.35 : 0.12 + bayer * 0.12;
          } else if (ny < 0.53) {
            v = 0.88;
          } else if (ny < 0.78) {
            const boat =
              nx > 0.52 && nx < 0.72 && ny > 0.63 && ny < 0.77 ? 0.85 : 0.3;
            v = boat;
          } else {
            v = 0.58 + (ny - 0.78) * 1.4;
          }
        } else if (scene === "road") {
          // Orange hill + diverging twin highway lanes
          const ridge =
            0.44 -
            0.26 * Math.exp(-(((nx - 0.42) / 0.24) ** 2)) -
            0.12 * Math.exp(-(((nx - 0.74) / 0.22) ** 2));
          if (ny < ridge) {
            v = ny < 0.15 ? 0.42 : 0.18;
          } else if (ny < 0.62) {
            v = nx < 0.58 ? 0.92 : 0.55;
          } else {
            const t = (ny - 0.62) / 0.38;
            const leftLane = Math.abs(nx - (0.38 - t * 0.12)) < 0.08 + t * 0.04;
            const rightLane =
              Math.abs(nx - (0.62 + t * 0.12)) < 0.08 + t * 0.04;
            v = leftLane || rightLane ? 0.05 : 0.85;
          }
        } else if (scene === "signpost") {
          // Pink mountain + pale horizon + right-side signpost
          const ridge =
            0.46 - 0.28 * Math.exp(-(((nx - 0.42) / 0.3) ** 2));
          const isPost =
            (Math.abs(nx - 0.72) < 0.03 && ny > 0.42 && ny < 0.82) ||
            (nx > 0.56 && nx < 0.86 && Math.abs(ny - 0.48) < 0.035) ||
            (nx > 0.6 && nx < 0.84 && Math.abs(ny - 0.58) < 0.035);

          if (isPost) {
            v = 0.06;
          } else if (ny < ridge) {
            v = 0.38;
          } else if (ny < 0.66) {
            v = 0.92;
          } else if (ny < 0.9) {
            v = 0.08;
          } else {
            v = 0.42;
          }
        } else {
          // Green CD/disc peeking out of a white sleeve
          const inSleeve = nx > 0.16 && nx < 0.62 && ny > 0.46 && ny < 0.92;
          const distCenter = Math.hypot(nx - 0.39, ny - 0.69);
          const distDisc = Math.hypot(nx - 0.62, ny - 0.69);

          if (ny < 0.18) {
            v = 0.78;
          } else if (inSleeve) {
            v = distCenter < 0.11 ? 0.88 : 0.04;
          } else if (distDisc < 0.23 && nx >= 0.62) {
            v = distDisc < 0.07 ? 0.08 : 0.92;
          } else if (ny > 0.92) {
            v = 0.88;
          } else {
            v = 0.34;
          }
        }

        const level = Math.min(
          3,
          Math.max(0, Math.floor((v + grain) * 3 + bayer))
        );
        ctx.fillStyle = ramp[level];
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
  }, [tone, scene, seed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="block aspect-square w-full [image-rendering:pixelated]"
    />
  );
}