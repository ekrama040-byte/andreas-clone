"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Eye, Mail, Moon, Sun } from "lucide-react";
import { useSkyTheme } from "@/components/SkyThemeContext";
import { buildSky, makeToneFills, type SkyField } from "@/lib/skyEngine";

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

const FOOTER_LINKS = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/about" },
  { label: "Writing", href: "/writing" },
  { label: "Play", href: "/play" },
] as const;

type HorseRigCache = {
  mark: Path2D;
  body: Path2D;
  clips: Record<keyof typeof HORSE_RIG_PARTS, Path2D>;
};

let horseRigCache: HorseRigCache | null = null;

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

const TWO_PI = Math.PI * 2;
const GALLOP_MS = 600;
const LENS_FPS = 24;

function computePose(phase: number, stride: number) {
  const wave = (offset: number) => Math.sin(TWO_PI * (phase - offset));
  const posCos = (offset: number) =>
    Math.max(0, Math.cos(TWO_PI * (phase - offset)));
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

function drawGallopingMask(
  mctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  scale: number,
  phase: number,
  stride: number
) {
  const rig = getHorseRig();
  const pose = computePose(phase, stride);
  const deg = Math.PI / 180;

  mctx.save();
  mctx.translate(ox, oy);
  mctx.scale(scale, scale);
  mctx.fillStyle = "#000000";

  mctx.translate(12.5, 11 + pose.lift);
  mctx.rotate(pose.pitch * deg);
  mctx.translate(-12.5, -11);

  if (stride < 0.01) {
    mctx.fill(rig.mark);
    mctx.restore();
    return;
  }

  // 1. Static torso
  mctx.save();
  mctx.clip(rig.body, "evenodd");
  mctx.fill(rig.mark);
  mctx.restore();

  // 2. Articulated limbs, head, and tail
  const drawPart = (
    name: keyof typeof HORSE_RIG_PARTS,
    angleDeg: number,
    nested?: () => void
  ) => {
    const part = HORSE_RIG_PARTS[name];
    const [px, py] = part.pivot;
    mctx.save();
    mctx.translate(px, py);
    mctx.rotate(angleDeg * deg);
    mctx.translate(-px, -py);

    if (part.disc > 0) {
      mctx.beginPath();
      mctx.arc(px, py, part.disc, 0, TWO_PI);
      mctx.fill();
    }

    mctx.save();
    mctx.clip(rig.clips[name]);
    mctx.fill(rig.mark);
    mctx.restore();

    if (nested) nested();
    mctx.restore();
  };

  drawPart("head", pose.head);
  drawPart("tail", pose.tail);
  drawPart("far", pose.far);
  drawPart("hindFront", pose.hindFront);
  drawPart("hindBack", pose.hindBack);
  drawPart("near", pose.near, () => {
    drawPart("knee", pose.knee);
  });

  mctx.restore();
}

const ZONES = [
  { city: "Wrocław", country: "PL", tz: "Europe/Warsaw" },
  { city: "The Hague", country: "NL", tz: "Europe/Amsterdam" },
  { city: "San Francisco", country: "US", tz: "America/Los_Angeles" },
];

function formatZone(tz: string, now: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZoneName: "shortOffset",
  }).formatToParts(now);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const hour = Number(get("hour"));
  return {
    time: `${get("hour")}:${get("minute")}`,
    offset: get("timeZoneName"),
    isDay: hour >= 6 && hour < 18,
  };
}

export function FooterSection() {
  const { palette, seed } = useSkyTheme();
  const [now, setNow] = useState<Date | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lensRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const maskCanvas = document.createElement("canvas");
    const mctx = maskCanvas.getContext("2d");
    if (!mctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lensCell = 16;
    const lensRadius = 130;
    const fills = makeToneFills(
      ctx,
      { deep: palette.deep, mid: palette.mid, pale: palette.pale },
      1,
      lensCell
    );

    let rafId = 0;
    let visible = true;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cachedLensField: SkyField | null = null;
    let lastLensUpdate = -Infinity;
    const originTime = performance.now();

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const pw = Math.round(width * dpr);
      const ph = Math.round(height * dpr);
      canvas.width = pw;
      canvas.height = ph;
      maskCanvas.width = pw;
      maskCanvas.height = ph;
    };

    resize();
    window.addEventListener("resize", resize);

    const render = (timeMs: number) => {
      rafId = 0;
      if (!visible) return;
      rafId = requestAnimationFrame(render);

      if (!width || !height) return;

      // Constrain horse height with top headroom so ears/horns never clip during gallop
      const topMargin = 28;
      const visibleRatio = 0.88;
      const maxHorseH = (height - topMargin) / visibleRatio;
      const maxHorseWFromH = (maxHorseH / 21) * 25;
      const horseW = Math.min(width * 0.52, 520, maxHorseWFromH);
      const scale = horseW / 25;
      const horseH = 21 * scale;
      const ox = (width - horseW) / 2;
      const oy = Math.max(topMargin, height - horseH * visibleRatio);

      const phase = reduced ? 0 : ((timeMs - originTime) / GALLOP_MS) % 1;
      const stride = reduced ? 0 : 1;

      // 1. Draw diagonal hatching + optional hover sky lens onto main canvas
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, width, height);

      ctx.strokeStyle = palette.deep;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const spacing = 7;
      for (let x = ox - horseH; x < ox + horseW + horseH; x += spacing) {
        ctx.moveTo(x, height + 20);
        ctx.lineTo(x + horseH + 60, oy - 60);
      }
      ctx.stroke();

      if (lensRef.current.active) {
        if (!cachedLensField || timeMs - lastLensUpdate >= 1000 / LENS_FPS) {
          lastLensUpdate = timeMs;
          const shift = ((timeMs - originTime) / 1000) * (width / 60);
          cachedLensField = buildSky({
            width: lensRadius * 2,
            height: lensRadius * 2,
            cell: lensCell,
            seed: seed + 57,
            shift,
            clouds: true,
          });
        }

        const { x: lx, y: ly } = lensRef.current;
        ctx.save();
        ctx.beginPath();
        ctx.arc(lx, ly, lensRadius, 0, TWO_PI);
        ctx.clip();

        const startX = lx - lensRadius;
        const startY = ly - lensRadius;

        for (const c of cachedLensField.cells) {
          ctx.fillStyle = fills[c.tone];
          ctx.fillRect(
            Math.round(startX + c.x),
            Math.round(startY + c.y),
            Math.ceil(c.w),
            Math.ceil(c.h)
          );
        }

        ctx.fillStyle = palette.pale;
        for (const d of cachedLensField.dots) {
          ctx.fillRect(
            Math.round(startX + d.x),
            Math.round(startY + d.y),
            Math.round(d.w),
            Math.round(d.h)
          );
        }

        ctx.restore();
      }

      // 2. Render the galloping horse silhouette onto offscreen mask
      mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mctx.clearRect(0, 0, width, height);
      drawGallopingMask(mctx, ox, oy, scale, phase, stride);

      // 3. Mask the hatching & hover sky lens to the running horse silhouette
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(maskCanvas, 0, 0);
      ctx.globalCompositeOperation = "source-over";
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !rafId) rafId = requestAnimationFrame(render);
    });
    io.observe(canvas);

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [palette, seed]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    lensRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  return (
    <footer
      id="contact"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        lensRef.current.active = false;
      }}
      className="relative z-20 w-full overflow-hidden bg-white pt-16"
    >
      {/* Top 3-Column Info Band */}
      <div className="relative z-10 mx-auto grid max-w-[1360px] grid-cols-1 gap-10 px-6 sm:px-10 lg:grid-cols-12">
        {/* Left: Signature + Social Pills + Visitors */}
        <div className="lg:col-span-6">
          <h2 className="font-serif text-[clamp(2.4rem,4.2vw,3.6rem)] leading-[0.98] italic font-normal text-[#0d0d0d]">
            <span className="block">Andreas</span>
            <span className="block">Kruszakin-Liboska</span>
          </h2>

          <div className="mt-7 flex flex-wrap items-center gap-2">
            {[
              { label: "LinkedIn", href: "https://linkedin.com" },
              { label: "X", href: "https://x.com" },
              { label: "GitHub", href: "https://github.com" },
              { label: "Instagram", href: "https://instagram.com" },
            ].map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center rounded-xl bg-[#f3f3f3] px-3.5 text-[13px] font-medium text-[#0d0d0d] transition-colors hover:bg-[#e8e8e8]"
              >
                {s.label}
              </a>
            ))}
            <a
              href="mailto:andreaskruszakin@gmail.com"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#f3f3f3] px-3.5 text-[13px] font-medium text-[#0d0d0d] transition-colors hover:bg-[#e8e8e8]"
            >
              <Mail className="h-3.5 w-3.5 text-[#666666]" />
              Email
            </a>
            <span className="inline-flex h-9 items-center gap-1.5 px-2 text-[13px] font-medium text-[#666666] tabular-nums">
              <Eye className="h-3.5 w-3.5" />
              <strong className="font-medium text-[#0d0d0d]">14,867</strong>{" "}
              visitors
            </span>
          </div>
        </div>

        {/* Middle: Site Links */}
        <nav aria-label="Footer" className="lg:col-span-2">
          <ul className="space-y-2 text-[15px] text-[#404040]">
            {FOOTER_LINKS.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="transition-opacity hover:opacity-50"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Right: Live Multi-Timezone Clocks */}
        <ul
          aria-label="Local times"
          className="space-y-2.5 text-[14px] text-[#404040] tabular-nums lg:col-span-4"
        >
          {ZONES.map((z) => {
            const formatted = now ? formatZone(z.tz, now) : null;
            return (
              <li
                key={z.city}
                className="grid grid-cols-[18px_1fr_auto_auto] items-center gap-3"
              >
                <span className="text-[#737373]">
                  {formatted?.isDay ? (
                    <Sun className="h-3.5 w-3.5" />
                  ) : (
                    <Moon className="h-3.5 w-3.5" />
                  )}
                </span>
                <span className="truncate text-[#0d0d0d]">
                  {z.city}, {z.country}
                </span>
                <time className="text-[#404040]">
                  {formatted?.time ?? "--:--"}
                </time>
                <span className="text-[#8c8c8c]">{formatted?.offset ?? ""}</span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Giant Galloping Diagonal-Hatched Cheval Horse with Hover Sky-Lens */}
      <div className="relative mt-6 h-[320px] w-full sm:h-[420px]">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="block h-full w-full [image-rendering:pixelated]"
        />
      </div>
    </footer>
  );
}