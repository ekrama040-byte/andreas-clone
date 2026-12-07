"use client";

import { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SkyCanvas } from "@/components/SkyCanvas";
import {
  SKY_PALETTES,
  SKY_THEME_ORDER,
  useSkyTheme,
} from "@/components/SkyThemeContext";
import {
  applyClearMask,
  buildSky,
  createTextClearMask,
  makeToneFills,
  trimBottomEdge,
  type SkyRect,
} from "@/lib/skyEngine";

const ROLES = [
  "Designer",
  "Engineer",
  "Founder",
  "Recruiter",
  "Friend",
  "Just curious",
] as const;

type VisitorRole = (typeof ROLES)[number];

const BEFORE_WORDS = ["Designer", "who", "ships", "with", "vision"];

const CELL = 22;
const WIND_SEC = 40;
const PEEK_PX = 80;
const STEPS = 12;
const TARGET_FPS = 24;

function clamp01(v: number) {
  return Math.min(1, Math.max(0, v));
}

function quantize(v: number, steps: number) {
  if (v <= 0) return 0;
  if (v >= 1) return 1;
  return Math.ceil(v * steps) / steps;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function PixelSkyHero() {
  const { themeId, palette, seed, setThemeId, regenerateSky } = useSkyTheme();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const bioRef = useRef<HTMLParagraphElement | null>(null);
  const slotRef = useRef<HTMLSpanElement | null>(null);

  const progressRef = useRef(0);
  const hoveredRef = useRef(false);

  const [progress, setProgress] = useState(0);
  const [landed, setLanded] = useState(false);
  const [cubeBox, setCubeBox] = useState({ x: 0, y: 0, size: 48 });
  const [badgeHovered, setBadgeHovered] = useState(false);

  const [passOpen, setPassOpen] = useState(false);
  const [visitorName, setVisitorName] = useState("");
  const [visitorRole, setVisitorRole] = useState<VisitorRole>("Recruiter");
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    hoveredRef.current = badgeHovered;
  }, [badgeHovered]);

  // Exact scroll progress: se = clamp01((sticky.top - stage.top) / (stage.height - sticky.height))
  useEffect(() => {
    const syncScroll = () => {
      const stage = stageRef.current;
      const sticky = stickyRef.current;
      if (!stage || !sticky) return;
      const sRect = stage.getBoundingClientRect();
      const kRect = sticky.getBoundingClientRect();
      const travel = sRect.height - kRect.height;
      const se = travel <= 0 ? 1 : clamp01((kRect.top - sRect.top) / travel);
      progressRef.current = se;
      setProgress(se);
    };

    syncScroll();
    window.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("resize", syncScroll);
    return () => {
      window.removeEventListener("scroll", syncScroll);
      window.removeEventListener("resize", syncScroll);
    };
  }, []);

  // 24 FPS Hero Sky + Feathered Clear Mask + Jagged Bottom Edge + Static Landed Cube
  useEffect(() => {
    const canvas = canvasRef.current;
    const sticky = stickyRef.current;
    if (!canvas || !sticky) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const colors = { deep: palette.deep, mid: palette.mid, pale: palette.pale };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const originTime = performance.now();

    let rafId = 0;
    let lastDraw = -Infinity;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let slotRect = { x: 0, y: 0, size: 54 };
    let clearMask: ((cx: number, cy: number) => number) | null = null;
    let titleCenterY = 0;
    let mouthOpen = 0;
    let frozenShift = 0;

    const measure = () => {
      const kRect = sticky.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = sticky.clientWidth;
      height = sticky.clientHeight;
      if (!width || !height) return;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      const scaleX = kRect.width / width || 1;
      const rel = (r: DOMRect): SkyRect => ({
        x: (r.left - kRect.left) / scaleX,
        y: (r.top - kRect.top) / scaleX,
        w: r.width / scaleX,
        h: r.height / scaleX,
      });

      if (slotRef.current) {
        const sr = rel(slotRef.current.getBoundingClientRect());
        slotRect = { x: sr.x, y: sr.y, size: Math.max(36, sr.h) };
      }

      const rects: SkyRect[] = [];
      if (titleRef.current) {
        const tr = rel(titleRef.current.getBoundingClientRect());
        titleCenterY = tr.y + tr.h / 2;
        rects.push(tr);
        if (bioRef.current) {
          const br = rel(bioRef.current.getBoundingClientRect());
          rects.push(br, {
            x: br.x,
            y: tr.y,
            w: br.w,
            h: br.y + br.h - tr.y,
          });
        }
      }

      clearMask = rects.length ? createTextClearMask(rects, CELL, seed) : null;
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(sticky);
    document.fonts?.ready.then(measure);

    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);

      if (now - lastDraw < 1000 / TARGET_FPS) return;
      lastDraw = now;
      if (!width || !height) return;

      const se = reduced ? 1 : progressRef.current;

      const be = quantize(
        1 - clamp01((se - 0.05) / 0.5),
        Math.max(2, Math.round(STEPS * 0.6))
      );
      const me = easeInOutCubic(clamp01((se - 0.6) / 0.25));
      const arcLift = Math.sin(Math.PI * me) * height * 0.08;

      const shift = reduced ? 0 : ((now - originTime) / 1000) * (width / WIND_SEC);

      const homeSize = Math.min(CELL * 10, width * 0.32);
      const home = {
        x: (width - homeSize) / 2,
        y: (titleCenterY || (height - PEEK_PX) / 2) - homeSize / 2,
        size: homeSize,
      };

      const cube = {
        x: home.x + (slotRect.x - home.x) * me,
        y: home.y + (slotRect.y - home.y) * me - arcLift,
        size: home.size + (slotRect.size - home.size) * me,
      };

      const isLanded = me >= 0.995;
      setLanded((prev) => (prev === isLanded ? prev : isLanded));
      if (isLanded) {
        setCubeBox((prev) =>
          Math.abs(prev.x - cube.x) < 1 &&
          Math.abs(prev.y - cube.y) < 1 &&
          Math.abs(prev.size - cube.size) < 1
            ? prev
            : { x: cube.x, y: cube.y, size: cube.size }
        );
      }

      const targetMouth = isLanded && hoveredRef.current ? 1 : 0;
      mouthOpen += (targetMouth - mouthOpen) * 0.32;
      if (Math.abs(targetMouth - mouthOpen) < 0.01) mouthOpen = targetMouth;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const fills = makeToneFills(ctx, colors, dpr, CELL);

      // 1) 4-sided drifting sky with feathered text clear mask & jagged bottom edge
      if (be > 0.01) {
        const raw = buildSky({
          width,
          height,
          cell: CELL,
          seed,
          shift,
          clouds: false,
          reveal: "none",
        });

        const trimmed = trimBottomEdge(
          raw.cells,
          CELL,
          height - PEEK_PX - CELL,
          CELL * 3,
          seed,
          shift
        );

        ctx.save();
        ctx.globalAlpha = be;
        for (const item of trimmed) {
          if (!item) continue;
          const cellObj = clearMask ? applyClearMask(item, clearMask) : item;
          ctx.fillStyle = fills[cellObj.tone];
          ctx.fillRect(
            Math.round(cellObj.x * dpr),
            Math.round(cellObj.y * dpr),
            Math.ceil(cellObj.w * dpr),
            Math.ceil(cellObj.h * dpr)
          );
        }
        ctx.restore();
      }

      // 2) Collected pixel cube flying into the inline slot (freezes & fills full once landed)
      const cubeAlpha = clamp01((se - 0.18) / 0.25);
      if (cubeAlpha > 0.01) {
        if (!isLanded) {
          frozenShift = shift * 0.45;
        }

        const gridN = 8;
        const subCell = cube.size / gridN;
        const blockField = buildSky({
          width: cube.size,
          height: cube.size,
          cell: subCell,
          seed: seed + 5,
          shift: frozenShift,
          clouds: false,
          cover: 0.5 + me * 0.35, // smoothly fills up to 0.85 as it lands
          dither: 0.55,
        });
        const cubeFills = makeToneFills(ctx, colors, dpr, Math.max(8, subCell));

        ctx.save();
        ctx.globalAlpha = cubeAlpha;

        const splitRow = gridN - 2;
        const splitPx = mouthOpen * subCell * 0.42;

        for (const c of blockField.cells) {
          const rowIdx = Math.floor(c.y / subCell);
          const colIdx = Math.floor(c.x / subCell);
          const isInnerCol = colIdx >= 1 && colIdx <= gridN - 2;
          let dy = 0;
          if (mouthOpen > 0.01 && isInnerCol) {
            dy = rowIdx < splitRow ? -splitPx * 0.45 : splitPx;
          }

          // Cap pure-white tone 4 -> dithered tone 3 once landed so the square stays solid on white
          const tone = isLanded ? Math.min(c.tone, 3) : c.tone;
          ctx.fillStyle = cubeFills[tone];
          ctx.fillRect(
            Math.round((cube.x + c.x) * dpr),
            Math.round((cube.y + c.y + dy) * dpr),
            Math.ceil(c.w * dpr),
            Math.ceil(c.h * dpr)
          );
        }

        if (mouthOpen > 0.05) {
          const slotX = Math.round((cube.x + subCell) * dpr);
          const slotW = Math.round((cube.size - subCell * 2) * dpr);
          const slotY = Math.round(
            (cube.y + splitRow * subCell - splitPx * 0.45) * dpr
          );
          const slotH = Math.max(2, Math.round(splitPx * 1.45 * dpr));
          ctx.fillStyle = "rgba(0,0,0,0.45)";
          ctx.fillRect(slotX, slotY, slotW, slotH);
        }

        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [palette, seed]);

  const out = clamp01(progress / 0.3);
  const swapped = progress >= 0.62;
  const navbarVisible = progress < 0.2 || progress > 0.88;
  const displayTitle = visitorName.trim() || visitorRole;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 1800);
    } catch {}
  };

  return (
    <>
      <div className="pointer-events-auto">
        <Navbar visible={navbarVisible} />
      </div>

      {/* Exact screens = 1.8 * max(640px, 100svh) */}
      <div
        ref={stageRef}
        style={{ height: "calc(1.8 * max(640px, 100svh))" }}
        className="relative w-full"
      >
        <section
          ref={stickyRef}
          style={{ height: "max(640px, 100svh)" }}
          className="sticky top-0 w-full overflow-hidden bg-transparent"
        >
          {/* Sky canvas sits behind .copy inside .sticky, and .sticky sits above WorkSection */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full [image-rendering:pixelated]"
          />

          {/* Centered Copy positioned strictly above peek + 24px */}
          <div
            style={{ bottom: `${PEEK_PX + 24}px` }}
            className="pointer-events-none absolute top-0 right-0 left-0 z-20 flex flex-col items-center justify-center gap-8 px-6 pt-[72px] text-center sm:px-10"
          >
            <h1
              ref={titleRef}
              className="relative grid w-full max-w-[12em] place-items-center font-serif text-[clamp(44px,8.2vw+18px,132px)] leading-[1.08] italic font-normal tracking-[-0.03em] text-[#050505]"
            >
              {/* Phase 1: word-by-word stagger exit */}
              <span
                aria-hidden={swapped}
                className="col-start-1 row-start-1 flex flex-wrap items-center justify-center gap-x-[0.26em]"
              >
                {BEFORE_WORDS.map((word, idx) => {
                  const gone = clamp01(out * 1.8 - idx * 0.16);
                  return (
                    <span
                      key={word}
                      style={{
                        opacity: 1 - gone,
                        transform: `translateY(${gone * -0.25}em)`,
                      }}
                      className="inline-block will-change-transform"
                    >
                      {word}
                    </span>
                  );
                })}
              </span>

              {/* Phase 2: Design [slot] Engineer / who ships growth */}
              <span
                aria-hidden={!swapped}
                className={`col-start-1 row-start-1 flex flex-col items-center justify-center transition-opacity duration-300 ${
                  swapped ? "opacity-100" : "opacity-0"
                }`}
              >
                <span className="inline-flex flex-wrap items-center justify-center gap-x-[0.24em]">
                  <span>Design</span>
                  <span
                    ref={slotRef}
                    aria-hidden="true"
                    className="inline-block h-[0.74em] w-[0.74em] align-middle"
                  />
                  <span>Engineer</span>
                </span>
                <span>who ships growth</span>
              </span>
            </h1>

            <p
              ref={bioRef}
              className="m-0 max-w-[34em] text-[18px] leading-[1.45] font-normal tracking-[-0.01em] text-[#111111] sm:text-[20px]"
            >
              I&apos;m Andreas, making precise, joyful interfaces and the tools
              to build them, from first sketch to production so that your team
              ships and your business grows.
            </p>
          </div>

          {/* Interactive Hit-Target + Peeking Ticket Stub over the landed cube */}
          {landed && (
            <div
              style={{
                left: `${cubeBox.x}px`,
                top: `${cubeBox.y}px`,
                width: `${cubeBox.size}px`,
                height: `${cubeBox.size}px`,
              }}
              className="pointer-events-none absolute z-30"
            >
              <div
                style={{
                  top: `${cubeBox.size * 0.68}px`,
                  left: `${cubeBox.size * 0.12}px`,
                  width: `${cubeBox.size * 0.76}px`,
                }}
                className="pointer-events-none absolute overflow-hidden"
              >
                <div
                  className={`rounded-b-[6px] border border-t-0 border-black/[0.09] bg-white px-1.5 py-1.5 shadow-[0_8px_20px_rgba(0,0,0,0.14)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    badgeHovered ? "translate-y-0" : "-translate-y-full"
                  }`}
                >
                  <div
                    className="w-full border-t-2 border-dotted"
                    style={{ borderColor: palette.deep }}
                  />
                  <div className="mt-1 flex items-center justify-between gap-1">
                    <span className="h-[3px] w-1/2 rounded-full bg-neutral-300" />
                    <span
                      className="h-[3px] w-1/3 rounded-full"
                      style={{ backgroundColor: palette.deep }}
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPassOpen(true)}
                onMouseEnter={() => setBadgeHovered(true)}
                onMouseLeave={() => setBadgeHovered(false)}
                aria-label="Your visitor pass"
                className="group pointer-events-auto relative h-full w-full min-h-[44px] min-w-[44px] cursor-pointer rounded-[4px] bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                <span
                  className={`pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[10px] bg-black px-2.5 py-1.5 font-sans text-[13px] leading-[16px] font-medium text-white shadow-md transition-[opacity,transform] duration-100 ease-out ${
                    badgeHovered
                      ? "translate-y-0 opacity-100 delay-[400ms]"
                      : "translate-y-1 opacity-0 delay-0"
                  }`}
                >
                  Your visitor pass
                </span>
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Visitor Pass Full-Screen Modal Overlay */}
      {passOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Your visitor pass"
          className="pointer-events-auto fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8"
        >
          <div className="pointer-events-none fixed inset-0">
            <SkyCanvas cell={22} drift={40} clouds={false} seedOffset={11} />
          </div>

          <div className="relative z-10 grid w-full max-w-[760px] grid-cols-1 items-center gap-5 md:grid-cols-[1fr_1.05fr]">
            {/* Left Card: Live Visitor Pass Ticket */}
            <div className="rounded-[24px] bg-white p-6 shadow-[0_24px_60px_rgba(0,0,0,0.14)] ring-1 ring-black/[0.06]">
              <div className="flex items-center justify-between text-[12px] text-[#737373]">
                <span>Visitor pass</span>
                <span className="font-medium text-[#0d0d0d]">No. 14,609</span>
              </div>

              <div className="mt-4 aspect-square w-full overflow-hidden rounded-xl border border-black/[0.05]">
                <SkyCanvas
                  cell={16}
                  drift={40}
                  clouds={false}
                  cover={0.82}
                  dither={0.55}
                  seedOffset={5}
                />
              </div>

              <div className="mt-5">
                <h3 className="text-[24px] font-medium tracking-tight text-[#0d0d0d]">
                  {displayTitle}
                </h3>
                <p className="mt-1 text-[13px] leading-snug text-[#666666]">
                  You are the 14,609th person to pick up a pass here.
                </p>
              </div>

              <div
                className="my-5 border-t-2 border-dotted"
                style={{ borderColor: palette.deep }}
              />

              <dl className="space-y-1.5 text-[12px]">
                <div className="flex items-center justify-between">
                  <dt className="text-[#8c8c8c]">First visit</dt>
                  <dd className="font-medium text-[#0d0d0d]">6 December 2026</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#8c8c8c]">Visits</dt>
                  <dd className="font-medium text-[#0d0d0d]">33</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#8c8c8c]">Pass ID</dt>
                  <dd className="flex items-center gap-2 font-mono text-[11px] font-medium text-[#0d0d0d]">
                    <span
                      className="inline-block h-2.5 w-14 rounded-xs"
                      style={{
                        background: `repeating-linear-gradient(90deg, ${palette.deep} 0 3px, transparent 3px 5px)`,
                      }}
                    />
                    S60K-EFOU
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right Card: Your Visitor Pass Customizer */}
            <div className="rounded-[24px] bg-white p-6 shadow-[0_24px_60px_rgba(0,0,0,0.14)] ring-1 ring-black/[0.06] sm:p-7">
              <h3 className="font-serif text-[32px] leading-none italic font-normal tracking-[-0.02em] text-[#0d0d0d]">
                Your visitor pass
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[#666666]">
                Change what it says and how it looks whenever you like.
              </p>

              <div className="mt-5">
                <label
                  htmlFor="visitor-pass-name"
                  className="block text-[12px] font-medium text-[#525252]"
                >
                  Name on the pass
                </label>
                <input
                  id="visitor-pass-name"
                  type="text"
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder="Your name"
                  className="mt-1.5 w-full rounded-xl border border-black/[0.1] bg-[#fafafa] px-3.5 py-2.5 text-[14px] text-[#0d0d0d] placeholder:text-[#a3a3a3] focus:border-black/30 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="mt-5">
                <p className="text-[12px] font-medium text-[#525252]">Here as</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {ROLES.map((role) => {
                    const active = visitorRole === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setVisitorRole(role)}
                        style={
                          active
                            ? {
                                backgroundColor: palette.tint,
                                color: palette.ink,
                              }
                            : undefined
                        }
                        className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                          active
                            ? "ring-1 ring-black/[0.06]"
                            : "bg-[#f4f4f4] text-[#404040] hover:bg-[#eaeaea]"
                        }`}
                      >
                        {role}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5">
                <p className="text-[12px] font-medium text-[#525252]">
                  Ink and sky
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                  {SKY_THEME_ORDER.map((id) => {
                    const p = SKY_PALETTES[id];
                    const selected = themeId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setThemeId(id)}
                        aria-label={`Set sky color to ${p.label}`}
                        style={{ backgroundColor: p.swatch }}
                        className={`h-7 w-7 rounded-full transition-transform hover:scale-110 ${
                          selected
                            ? "scale-110 ring-2 ring-[#0d0d0d] ring-offset-2"
                            : ""
                        }`}
                      />
                    );
                  })}

                  <button
                    type="button"
                    onClick={regenerateSky}
                    className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-[#f4f4f4] px-3 py-1.5 text-[12px] font-medium text-[#262626] transition-colors hover:bg-[#e8e8e8]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    New sky
                  </button>
                </div>
              </div>

              <div className="mt-7 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setPassOpen(false)}
                  className="rounded-full bg-[#0d0d0d] px-5 py-2.5 text-[13px] font-medium text-white transition-transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  Keep my pass
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="rounded-full bg-[#f3f3f3] px-5 py-2.5 text-[13px] font-medium text-[#0d0d0d] transition-colors hover:bg-[#e7e7e7]"
                >
                  {copiedShare ? "Copied!" : "Share"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}