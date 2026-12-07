"use client";

import { useEffect, useRef, useState } from "react";
import { useScroll, useMotionValueEvent, AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { SkySeam } from "./SkySeam";
import { useSkyTheme, type SkyPalette } from "@/components/SkyThemeContext";
import { makeToneFills } from "@/lib/skyEngine";

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

type CountryCode = "PL" | "NL" | "US";

const ROUTE: ReadonlyArray<{
  name: string;
  lon: number;
  lat: number;
  code: CountryCode;
}> = [
  { name: "Poland", lon: 19.4, lat: 52.1, code: "PL" },
  { name: "The Netherlands", lon: 4.3, lat: 52.08, code: "NL" },
  { name: "United States", lon: -98.0, lat: 39.0, code: "US" },
];

function SquareFlag({ code }: { code: CountryCode }) {
  if (code === "PL") {
    return (
      <svg
        viewBox="0 0 16 16"
        className="h-4 w-4 shrink-0 overflow-hidden rounded-[4px] ring-1 ring-black/[0.08]"
        aria-hidden="true"
      >
        <rect width="16" height="8" fill="#FFFFFF" />
        <rect y="8" width="16" height="8" fill="#DC143C" />
      </svg>
    );
  }

  if (code === "NL") {
    return (
      <svg
        viewBox="0 0 16 16"
        className="h-4 w-4 shrink-0 overflow-hidden rounded-[4px] ring-1 ring-black/[0.08]"
        aria-hidden="true"
      >
        <rect width="16" height="5.33" fill="#AE1C28" />
        <rect y="5.33" width="16" height="5.34" fill="#FFFFFF" />
        <rect y="10.67" width="16" height="5.33" fill="#21468B" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 16 16"
      className="h-4 w-4 shrink-0 overflow-hidden rounded-[4px] ring-1 ring-black/[0.08]"
      aria-hidden="true"
    >
      <rect width="16" height="16" fill="#FFFFFF" />
      {[0, 2.46, 4.92, 7.38, 9.85, 12.31, 14.77].map((y) => (
        <rect key={y} y={y} width="16" height="1.23" fill="#B22234" />
      ))}
      <rect width="8.5" height="8.6" fill="#3C3B6E" />
      {[1.8, 4.3, 6.8].map((cy) =>
        [1.8, 4.25, 6.7].map((cx) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="0.6" fill="#FFFFFF" />
        ))
      )}
    </svg>
  );
}

const MOVEMENTS = [
  {
    lines: [
      "Every project starts as weather.",
      "A founder walks in with a sky full of ideas, all moving at once, and most of them are good.",
      "My first job is finding the gap in the cloud: the one clear way through, the one everybody sees once someone points at it.",
      "That's the vision part. It's mostly listening, and then a lot of polite no's.",
    ],
  },
  {
    lines: [
      "Then I pack it down.",
      "Words first, then tokens and type, then the screen. The landing page comes last, which drives founders slightly mad.",
      "Every edge has a reason I can say out loud. That's the precise part.",
      "And somewhere in there goes a thing no spreadsheet asked for: a colour, a bounce, a cube with opinions. That's the joyful part.",
      "Then I break one rule on purpose, so you can tell a person made it.",
    ],
  },
  {
    quote: {
      text: "Cutting directly into colour reminds me of a sculptor's carving into stone.",
      by: "Henri Matisse",
    },
    lines: [
      "He made the cut-outs late in life, from a chair, with scissors and painted paper. Pure joy, cut to an exact edge.",
      "I stood in front of them this summer and finally had a name for what I'd been chasing since I was 17.",
    ],
  },
  {
    lines: [
      "A neat cube is easy to get.",
      "Customers get it, so they buy. Investors get it, so they say yes. Everyone else gets to enjoy it.",
    ],
  },
];

const LAND_BLOBS: Array<[number, number, number]> = [
  [52, 19, 9], [52, 6, 7], [47, 2, 7], [41, -4, 6], [54, -2, 5],
  [62, 15, 10], [58, 36, 14], [44, 24, 7], [42, 13, 4],
  [24, 10, 18], [12, 18, 16], [16, -6, 11],
  [72, -40, 13], [65, -18, 5],
  [40, -76, 12], [38, -96, 16], [38, -118, 13], [54, -100, 18],
  [56, -72, 13], [24, -102, 8], [-4, -62, 16],
];

const HORSE_PATH =
  "M9.29116 0.0272083C9.42217 -0.0531878 9.587 0.0557584 9.5646 0.207872L9.4767 0.804552C9.45612 0.946414 9.61877 1.04135 9.73256 0.953966L10.8898 0.0652943C11.0134 -0.0292278 11.1912 0.06617 11.1808 0.221544L11.1134 1.23424C11.1052 1.35849 11.1683 1.47645 11.2736 1.54381C13.3379 2.86506 13.9644 5.08507 14.5021 8.11608C14.5302 8.27431 14.6658 8.39045 14.8263 8.39049H20.2843C20.7596 8.39059 21.276 8.67581 21.7824 9.12682C22.2892 9.57833 22.7886 10.1971 23.2277 10.8671C23.6669 11.5371 24.0471 12.2597 24.3175 12.9169C24.5877 13.5736 24.7492 14.1672 24.7492 14.5809C24.7491 15.3511 24.5303 15.7315 24.2951 15.9169C24.0609 16.1011 23.8122 16.0905 23.7521 16.0848C23.7435 16.084 23.7349 16.0839 23.7267 16.0838H19.6798C19.6052 16.0838 19.5497 16.0181 19.5255 15.9452C19.5014 15.8721 19.5055 15.7841 19.5587 15.7333C19.9361 15.3728 20.4523 14.6774 20.6574 13.4608C20.7423 12.9568 20.6679 12.5647 20.508 12.2938C20.3479 12.023 20.1013 11.8725 19.8419 11.8495C19.3244 11.8039 18.7441 12.2675 18.6857 13.3241C18.582 15.2001 18.662 19.0292 18.6818 19.8856C18.6838 19.9873 18.6015 20.0682 18.5001 20.0682H15.7453C15.6453 20.0682 15.5638 19.9874 15.5636 19.8876V15.1991C15.5636 15.111 15.4925 15.0392 15.4044 15.0389H14.7111C14.6229 15.0391 14.552 15.1092 14.5519 15.1971V19.8876C14.5518 19.9875 14.4702 20.0682 14.3703 20.0682H11.0949C10.9804 20.068 10.8951 19.9626 10.9181 19.8505L11.8673 15.2313C11.8877 15.1323 11.812 15.0393 11.7111 15.0389H9.03237C8.9441 15.0389 8.87221 15.1108 8.87221 15.1991V15.9422C8.87233 16.0144 8.92078 16.0777 8.99038 16.0965L10.2082 16.4227C10.2872 16.444 10.3428 16.5157 10.3429 16.5975V18.5184C10.3429 18.6184 10.2612 18.7 10.1613 18.7001H6.49624C6.39623 18.7001 6.31465 18.6184 6.3146 18.5184V15.6229C6.3146 15.4968 6.14303 15.4594 6.09096 15.5741L4.15639 19.8612C4.09956 19.9871 3.97418 20.0681 3.83608 20.0682H0.180807C0.0451768 20.0679 -0.0419036 19.924 0.0206503 19.8036L7.2521 5.88561C7.30736 5.77924 7.23033 5.65229 7.11049 5.65221H4.70131C4.61168 5.65221 4.53739 5.58666 4.5226 5.50182L4.51967 5.46471L4.6476 1.60729C4.65089 1.50973 4.73066 1.43256 4.82827 1.43248H6.95913C6.98855 1.43246 7.01802 1.42441 7.04311 1.40904L9.29116 0.0272083ZM8.23256 2.33776C8.04454 2.33796 7.89192 2.49054 7.89174 2.67858C7.89174 2.86676 8.04443 3.01919 8.23256 3.0194C8.42088 3.0194 8.57436 2.86689 8.57436 2.67858C8.57419 2.49041 8.42077 2.33776 8.23256 2.33776Z";

const HORSE_RIG_PARTS = {
  near: {
    clip: "-2,11.45 6.2,15.37 5.65,19.2 -2.29,15.1",
    pivot: [4.6, 14.6] as [number, number],
    disc: 1.6,
  },
  knee: {
    clip: "-2.18,14.89 5.69,18.92 5.3,22 -2.18,22",
    pivot: [3.24, 17.51] as [number, number],
    disc: 1.78,
  },
  far: {
    clip: "6.2,13.8 10.6,13.8 10.6,15 10.75,18.8 10.5,22 5.3,22 5.69,18.92 6.2,15.37",
    pivot: [7.6, 15.3] as [number, number],
    disc: 1.2,
  },
  hindFront: {
    clip: "10.6,13.8 15.05,13.8 15.05,22 10.5,22 10.75,18.8 10.6,15",
    pivot: [13.2, 15.3] as [number, number],
    disc: 1.3,
  },
  hindBack: {
    clip: "15.05,13.8 19.2,13.8 19.2,22 15.05,22",
    pivot: [17.1, 15.3] as [number, number],
    disc: 1.5,
  },
  head: {
    clip: "-2,10.01 16,2.15 16,-4 -2,-4",
    pivot: [7.2, 6] as [number, number],
    disc: 0,
  },
  tail: {
    clip: "19.2,25 19.2,14.5 19.84,11.85 24.53,6.4 30,6.4 30,25",
    pivot: [19.84, 11.85] as [number, number],
    disc: 0,
  },
};

const HORSE_BODY_CUTOUTS = [
  "-2,11.8 6.2,15.7 6.2,22 -2,22",
  "6.2,15.3 19.2,15.3 19.2,22 6.2,22",
  "-2,5.72 7.4,5.72 16,1.35 16,-4 -2,-4",
  "19.2,25 19.2,14.5 19.84,11.85 28.14,6.4 30,6.4 30,25",
];

type HorseRigCache = {
  mark: Path2D;
  body: Path2D;
  clips: Record<keyof typeof HORSE_RIG_PARTS, Path2D>;
};

let horseRigCache: HorseRigCache | null = null;

function darkenHex(hex: string, amount = 0.09): string {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  const r = Math.max(0, Math.round(((num >> 16) & 255) * (1 - amount)));
  const g = Math.max(0, Math.round(((num >> 8) & 255) * (1 - amount)));
  const b = Math.max(0, Math.round((num & 255) * (1 - amount)));
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

function addPoly(path: Path2D, pts: string) {
  pts.split(" ").forEach((pair, idx) => {
    const [x, y] = pair.split(",").map(Number);
    if (idx === 0) path.moveTo(x, y);
    else path.lineTo(x, y);
  });
  path.closePath();
  return path;
}

function getHorseRig(): HorseRigCache {
  if (horseRigCache) return horseRigCache;
  const body = new Path2D();
  body.rect(-10, -10, 50, 50);
  HORSE_BODY_CUTOUTS.forEach((poly) => addPoly(body, poly));

  const clips = {} as Record<keyof typeof HORSE_RIG_PARTS, Path2D>;
  (Object.keys(HORSE_RIG_PARTS) as Array<keyof typeof HORSE_RIG_PARTS>).forEach(
    (key) => {
      clips[key] = addPoly(new Path2D(), HORSE_RIG_PARTS[key].clip);
    }
  );

  horseRigCache = {
    mark: new Path2D(HORSE_PATH),
    body,
    clips,
  };
  return horseRigCache;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const TWO_PI = Math.PI * 2;
const GALLOP_MS = 500;
const SCROLL_ACTIVE_MS = 180;

interface GaitState {
  phase: number;
  stride: number;
}

function stepGait(gait: GaitState, dtSec: number, moving: boolean): GaitState {
  const nextStride =
    gait.stride + ((moving ? 1 : 0) - gait.stride) * (1 - Math.exp(-dtSec / 0.1));
  return {
    phase: (gait.phase + (dtSec * 1000) / GALLOP_MS) % 1,
    stride: nextStride < 0.01 && !moving ? 0 : nextStride,
  };
}

function computePose({ phase, stride }: GaitState) {
  const wave = (offset: number) => Math.sin(TWO_PI * (phase - offset));
  const posCos = (offset: number) => Math.max(0, Math.cos(TWO_PI * (phase - offset)));
  return {
    lift: -0.7 * stride * Math.max(0, wave(0.62)),
    pitch: 3 * stride * wave(0.15),
    head: -5 * stride * wave(0.25),
    tail: stride * (-24 + 6 * Math.sin(TWO_PI * (phase * 2 - 0.1))),
    near: stride * (-4 + 18 * wave(0.55)),
    knee: -60 * stride * posCos(0.55) ** 2,
    far: stride * 26 * wave(0.47),
    hindFront: stride * 24 * wave(0.08),
    hindBack: stride * 24 * wave(0),
  };
}

function drawGallopingHorse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  gait: GaitState,
  seaColor: string,
  dotColor: string
) {
  const rig = getHorseRig();
  const pose = computePose(gait);
  const deg = Math.PI / 180;

  const drawRiggedPass = () => {
    ctx.save();
    ctx.translate(12.5, 11 + pose.lift);
    ctx.rotate(pose.pitch * deg);
    ctx.translate(-12.5, -11);

    if (gait.stride < 0.01) {
      ctx.fill(rig.mark);
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.clip(rig.body, "evenodd");
    ctx.fill(rig.mark);
    ctx.restore();

    const drawPart = (
      name: keyof typeof HORSE_RIG_PARTS,
      angleDeg: number,
      nested?: () => void
    ) => {
      const part = HORSE_RIG_PARTS[name];
      const [px, py] = part.pivot;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angleDeg * deg);
      ctx.translate(-px, -py);

      if (part.disc > 0) {
        ctx.beginPath();
        ctx.arc(px, py, part.disc, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.clip(rig.clips[name]);
      ctx.fill(rig.mark);
      ctx.restore();

      if (nested) nested();
      ctx.restore();
    };

    drawPart("head", pose.head);
    drawPart("tail", pose.tail);
    drawPart("far", pose.far);
    drawPart("hindFront", pose.hindFront);
    drawPart("hindBack", pose.hindBack);
    drawPart("near", pose.near, () => {
      drawPart("knee", pose.knee);
    });

    ctx.restore();
  };

  ctx.save();
  ctx.translate(x - 12.5 * scale, y - 20.07 * scale);
  ctx.scale(scale, scale);

  // Active-ink halo so the white horse pops over white continents
  ctx.shadowColor = seaColor;
  ctx.shadowBlur = 5;
  ctx.fillStyle = dotColor;
  drawRiggedPass();

  ctx.shadowBlur = 0;
  ctx.fillStyle = dotColor;
  drawRiggedPass();

  ctx.restore();
}

function projectOrtho(
  latDeg: number,
  lonDeg: number,
  cLatDeg: number,
  cLonDeg: number,
  cx: number,
  cy: number,
  radius: number
) {
  const toRad = Math.PI / 180;
  const lat = latDeg * toRad;
  const lon = lonDeg * toRad;
  const cLat = cLatDeg * toRad;
  const cLon = cLonDeg * toRad;

  const cosC =
    Math.sin(cLat) * Math.sin(lat) +
    Math.cos(cLat) * Math.cos(lat) * Math.cos(lon - cLon);

  return {
    x: cx + radius * Math.cos(lat) * Math.sin(lon - cLon),
    y:
      cy -
      radius *
        (Math.cos(cLat) * Math.sin(lat) -
          Math.sin(cLat) * Math.cos(lat) * Math.cos(lon - cLon)),
    visible: cosC > -0.05,
  };
}

function getLandStrength(lat: number, lon: number) {
  let maxS = 0;
  for (let i = 0; i < LAND_BLOBS.length; i++) {
    const [bLat, bLon, bRad] = LAND_BLOBS[i];
    const dLat = lat - bLat;
    const dLon = (lon - bLon) * Math.cos((bLat * Math.PI) / 180);
    const dist = Math.sqrt(dLat * dLat + dLon * dLon);
    if (dist < bRad * 1.35) {
      const s = 1 - dist / (bRad * 1.35);
      if (s > maxS) maxS = s;
    }
  }
  return maxS;
}

interface LabelPos {
  x: number;
  y: number;
  visible: boolean;
}

export function BuiltToMoveSection() {
  const { palette } = useSkyTheme();
  const paletteRef = useRef<SkyPalette>(palette);
  paletteRef.current = palette;

  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0);
  const lastScrollTimeRef = useRef(-Infinity);
  const gaitRef = useRef<GaitState>({ phase: 0, stride: 0 });
  const toneCacheRef = useRef<{
    key: string;
    fills: Array<string | CanvasPattern>;
    oceanShade: string;
  } | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const [ui, setUi] = useState({
    blueBgOpacity: 0,
    poland: { x: 0, y: 0, visible: false } as LabelPos,
    netherlands: { x: 0, y: 0, visible: false } as LabelPos,
    usa: { x: 0, y: 0, visible: false } as LabelPos,
    showTimeEngineer: false,
    manifestoOpacity: 0,
  });

  const drawFrame = (p: number, gait: GaitState, updateUi: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const activePalette = paletteRef.current;
    const globeSea = activePalette.deep;
    const globeDot = activePalette.pale;

    const w = window.innerWidth;
    const h = window.innerHeight;

    const riseT = easeInOutCubic(clamp01(p / 0.18));
    const shrinkT = easeInOutCubic(clamp01((p - 0.18) / 0.52));
    const leg1T = easeInOutCubic(clamp01((p - 0.18) / 0.2));
    const leg2T = easeInOutCubic(clamp01((p - 0.42) / 0.36));

    const bigRadius = Math.max(w, h) * 0.78;
    const smallRadius = Math.min(w, h) * 0.24;
    const radius = lerp(bigRadius, smallRadius, shrinkT);

    const cx = w * 0.5;
    const cy =
      p < 0.18
        ? lerp(h * 0.45 + bigRadius, h * 0.52, riseT)
        : lerp(h * 0.52, h * 0.37, shrinkT);

    const camLon = lerp(lerp(15, 2, leg1T), -42, shrinkT);
    const camLat = lerp(52, 58, shrinkT);

    const horseLat =
      p < 0.42
        ? lerp(ROUTE[0].lat, ROUTE[1].lat, leg1T)
        : lerp(ROUTE[1].lat, ROUTE[2].lat, leg2T);
    const horseLon =
      p < 0.42
        ? lerp(ROUTE[0].lon, ROUTE[1].lon, leg1T)
        : lerp(ROUTE[1].lon, ROUTE[2].lon, leg2T);

    ctx.clearRect(0, 0, w, h);

    const cell = Math.round(lerp(w < 640 ? 12 : 16, w < 640 ? 9 : 12, shrinkT));

    const cacheKey = `${activePalette.id}-${cell}`;
    if (!toneCacheRef.current || toneCacheRef.current.key !== cacheKey) {
      toneCacheRef.current = {
        key: cacheKey,
        fills: makeToneFills(
          ctx,
          { deep: activePalette.deep, mid: activePalette.mid, pale: activePalette.pale },
          1,
          cell
        ),
        oceanShade: darkenHex(activePalette.deep, 0.09),
      };
    }
    const { fills, oceanShade } = toneCacheRef.current;

    const minX = Math.max(0, Math.floor((cx - radius - cell) / cell) * cell);
    const maxX = Math.min(w, Math.ceil((cx + radius + cell) / cell) * cell);
    const minY = Math.max(0, Math.floor((cy - radius - cell) / cell) * cell);
    const maxY = Math.min(h, Math.ceil((cy + radius + cell) / cell) * cell);

    const toRad = Math.PI / 180;
    const cLat = camLat * toRad;
    const cLon = camLon * toRad;

    for (let y = minY; y < maxY; y += cell) {
      const dy = (cy - (y + cell / 2)) / radius;
      for (let x = minX; x < maxX; x += cell) {
        const dx = (x + cell / 2 - cx) / radius;
        const r2 = dx * dx + dy * dy;
        if (r2 > 1) continue;

        const rho = Math.sqrt(r2);
        const c = Math.asin(rho);
        const sinC = Math.sin(c);
        const cosC = Math.cos(c);

        const lat =
          Math.asin(
            cosC * Math.sin(cLat) + (dy * sinC * Math.cos(cLat)) / (rho || 1)
          ) / toRad;
        const lon =
          (cLon +
            Math.atan2(
              dx * sinC,
              rho * Math.cos(cLat) * cosC - dy * Math.sin(cLat) * sinC
            )) /
          toRad;

        const land = getLandStrength(lat, lon);
        const threshold =
          BAYER_4X4[Math.floor(y / cell) & 3][Math.floor(x / cell) & 3] / 16;
        const rim = rho > 0.86 ? (rho - 0.86) / 0.14 : 0;

        if (land > 0.46 + threshold * 0.2) {
          ctx.fillStyle = fills[4];
        } else if (land > 0.34 + threshold * 0.2) {
          ctx.fillStyle = fills[3];
        } else if (land > 0.18 + threshold * 0.22 || rim > 0.52 + threshold * 0.32) {
          ctx.fillStyle = fills[2];
        } else if (rim > 0.22 + threshold * 0.3) {
          ctx.fillStyle = fills[1];
        } else {
          ctx.fillStyle = shrinkT > 0.08 ? oceanShade : fills[0];
        }

        ctx.fillRect(x, y, cell, cell);
      }
    }

    const drawRoute = (
      from: (typeof ROUTE)[number],
      to: (typeof ROUTE)[number],
      t: number
    ) => {
      if (t <= 0.01) return;
      const pts: Array<{ x: number; y: number }> = [];
      const steps = 32;
      for (let i = 0; i <= Math.floor(steps * t); i++) {
        const frac = i / steps;
        const lat = lerp(from.lat, to.lat, frac) + Math.sin(frac * Math.PI) * 6;
        const lon = lerp(from.lon, to.lon, frac);
        const pt = projectOrtho(lat, lon, camLat, camLon, cx, cy, radius);
        if (pt.visible) pts.push(pt);
      }
      if (pts.length < 2) return;

      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.strokeStyle = globeDot;
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.stroke();

      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.strokeStyle = globeSea;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.stroke();
    };

    drawRoute(ROUTE[0], ROUTE[1], leg1T);
    drawRoute(ROUTE[1], ROUTE[2], leg2T);

    const pPos = projectOrtho(ROUTE[0].lat, ROUTE[0].lon, camLat, camLon, cx, cy, radius);
    const nlPos = projectOrtho(ROUTE[1].lat, ROUTE[1].lon, camLat, camLon, cx, cy, radius);
    const usPos = projectOrtho(ROUTE[2].lat, ROUTE[2].lon, camLat, camLon, cx, cy, radius);

    const drawPin = (pt: { x: number; y: number; visible: boolean }) => {
      if (!pt.visible) return;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = globeDot;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = globeSea;
      ctx.fill();
    };

    if (p > 0.1) drawPin(pPos);
    if (p > 0.3) drawPin(nlPos);
    if (p > 0.65) drawPin(usPos);

    if (p > 0.08) {
      const hPt = projectOrtho(horseLat, horseLon, camLat, camLon, cx, cy, radius);
      if (hPt.visible) {
        drawGallopingHorse(
          ctx,
          hPt.x,
          hPt.y,
          lerp(3.4, 2.9, shrinkT),
          gait,
          globeSea,
          globeDot
        );
      }
    }

    if (updateUi) {
      setUi({
        blueBgOpacity: easeInOutCubic(clamp01((p - 0.12) / 0.1)),
        poland: { x: pPos.x, y: pPos.y, visible: p > 0.1 && pPos.visible },
        netherlands: { x: nlPos.x, y: nlPos.y, visible: p > 0.3 && nlPos.visible },
        usa: { x: usPos.x, y: usPos.y, visible: p > 0.62 && usPos.visible },
        showTimeEngineer: p > 0.8,
        manifestoOpacity: easeInOutCubic(clamp01((p - 0.6) / 0.18)),
      });
    }
  };

  // Repaint immediately whenever the Visitor Pass color changes
  useEffect(() => {
    toneCacheRef.current = null;
    drawFrame(progressRef.current, gaitRef.current, false);
  }, [palette]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (latest !== progressRef.current) {
      lastScrollTimeRef.current = performance.now();
    }
    progressRef.current = latest;
    drawFrame(latest, gaitRef.current, true);
  });

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(progressRef.current, gaitRef.current, true);
    };

    const tick = (now: number) => {
      const dtSec = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      const isScrolling = now - lastScrollTimeRef.current < SCROLL_ACTIVE_MS;

      if (isScrolling || gaitRef.current.stride > 0) {
        gaitRef.current = stepGait(gaitRef.current, dtSec, isScrolling);
        drawFrame(progressRef.current, gaitRef.current, false);
      }
      rafId = requestAnimationFrame(tick);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <section ref={sectionRef} id="about" className="relative w-full bg-white">
      <div className="relative h-[460vh] w-full">
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-white">
          <div
            style={{
              opacity: ui.blueBgOpacity,
              backgroundColor: palette.deep,
            }}
            className="pointer-events-none absolute inset-0 z-0 transition-colors duration-300"
          />

          <canvas
            ref={canvasRef}
            className="relative z-10 h-full w-full [image-rendering:pixelated]"
          />

          {ui.poland.visible && (
            <div
              style={{ left: ui.poland.x - 10, top: ui.poland.y + 12 }}
              className="pointer-events-none absolute z-30 inline-flex -translate-x-1/2 items-center gap-2 rounded-[9px] bg-white px-2.5 py-1.5 text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap text-[#0d0d0d] shadow-[0_4px_14px_rgba(0,0,0,0.08)]"
            >
              <SquareFlag code={ROUTE[0].code} />
              <span>{ROUTE[0].name}</span>
            </div>
          )}

          {ui.netherlands.visible && (
            <div
              style={{ left: ui.netherlands.x + 18, top: ui.netherlands.y + 8 }}
              className="pointer-events-none absolute z-30 inline-flex items-center gap-2 rounded-[9px] bg-white px-2.5 py-1.5 text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap text-[#0d0d0d] shadow-[0_4px_14px_rgba(0,0,0,0.08)]"
            >
              <SquareFlag code={ROUTE[1].code} />
              <span>{ROUTE[1].name}</span>
            </div>
          )}

          {ui.usa.visible && (
            <div
              style={{ left: ui.usa.x, top: ui.usa.y + 12 }}
              className="pointer-events-none absolute z-30 inline-flex -translate-x-1/2 items-center gap-2 rounded-[9px] bg-white px-2.5 py-1.5 text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap text-[#0d0d0d] shadow-[0_4px_14px_rgba(0,0,0,0.08)]"
            >
              {ui.showTimeEngineer ? (
                <>
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-[4px] bg-[#1a1a1a] text-[8px] font-bold text-white">
                    Cal
                  </span>
                  <span>Time Engineer</span>
                </>
              ) : (
                <>
                  <SquareFlag code={ROUTE[2].code} />
                  <span>{ROUTE[2].name}</span>
                </>
              )}
            </div>
          )}

          <div
            style={{
              opacity: ui.manifestoOpacity,
              transform: `translateY(${(1 - ui.manifestoOpacity) * 28}px)`,
            }}
            className="pointer-events-auto absolute right-0 bottom-14 left-0 z-20 mx-auto flex max-w-[1280px] flex-col justify-between gap-8 px-6 sm:px-10 md:flex-row md:items-end"
          >
            <h2 className="font-sans text-[clamp(2.8rem,5.5vw,4.5rem)] leading-[1.02] font-semibold tracking-[-0.03em] text-white/85">
              Built to move
            </h2>

            <div className="max-w-[460px]">
              <p className="text-[16px] leading-[1.45] text-white/95 sm:text-[19px]">
                Like the horse, I work best in motion. With the teams I work
                with, I find the clear way through and build the tools that get
                us there. Here&apos;s how that crossing works.
              </p>

              <button
                type="button"
                onClick={() => setDialogOpen(true)}
                className="group mt-6 inline-flex items-center gap-2 focus:outline-none"
              >
                <span className="rounded-full bg-[#0d0d0d] px-6 py-3 text-[14px] font-medium text-white transition-transform group-hover:scale-[1.02]">
                  How I design
                </span>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0d0d0d] text-white transition-transform group-hover:scale-105 group-hover:rotate-12">
                  <ArrowUpRight className="h-4 w-4 stroke-[2.2]" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live Drifting 5-Tone Pixelated Cloud Seam */}
      <SkySeam />

      {/* "How I design" Dialog */}
      <AnimatePresence>
        {dialogOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDialogOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-8 text-[#0d0d0d] shadow-2xl sm:p-10"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-3xl italic">How I design</h3>
                <button
                  type="button"
                  onClick={() => setDialogOpen(false)}
                  aria-label="Close"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-8 space-y-8 text-[15px] leading-[1.65] text-neutral-700">
                {MOVEMENTS.map((m, i) => (
                  <div key={i} className="space-y-3">
                    {m.quote && (
                      <blockquote
                        style={{ borderColor: palette.deep }}
                        className="border-l-2 pl-4 font-serif text-xl italic text-[#0d0d0d]"
                      >
                        &ldquo;{m.quote.text}&rdquo;
                        <footer className="mt-1 font-sans text-xs not-italic text-neutral-500">
                          — {m.quote.by}
                        </footer>
                      </blockquote>
                    )}
                    {m.lines.map((line, j) => (
                      <p key={j}>{line}</p>
                    ))}
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}