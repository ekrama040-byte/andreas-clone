"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SkyCanvas } from "@/components/SkyCanvas";
import {
  PLAY_CATEGORIES,
  PLAY_ITEMS,
  type PlayCategory,
  type PlayItem,
} from "@/lib/playData";

type PlayMode = "mix" | "sort";

const CARD_SIZE = 320;
const CARD_GAP = 36;
const CELL_STEP = CARD_SIZE + CARD_GAP; // 356px horizontal stride

const SORT_HEADER_H = 44;
const SORT_ROW_GAP = 56;
const SORT_ROW_STRIDE = SORT_HEADER_H + CARD_SIZE + SORT_ROW_GAP; // 420px vertical stride

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

// Deterministic 2D tile picker for Mix mode so neighbors don't repeat
function pickMixItemAt(col: number, row: number): PlayItem {
  const len = PLAY_ITEMS.length;
  const h =
    Math.imul(col, 374761393) ^
    Math.imul(row, 668265263) ^
    Math.imul(col + row, 1442695041);
  const idx = mod(col * 5 + row * 11 + ((h >>> 16) & 3), len);
  return PLAY_ITEMS[idx];
}

function PlayMedia({
  item,
  className = "",
  controls = false,
}: {
  item: PlayItem;
  className?: string;
  controls?: boolean;
}) {
  if (item.type === "video") {
    return (
      <video
        src={item.src}
        autoPlay
        loop
        muted={!controls}
        controls={controls}
        playsInline
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <img
      src={item.src}
      alt={item.title}
      draggable={false}
      loading="lazy"
      decoding="async"
      className={`h-full w-full object-cover ${className}`}
    />
  );
}

function PlayCard({
  item,
  style,
  onClick,
}: {
  item: PlayItem;
  style: React.CSSProperties;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={style}
      className="group absolute top-0 left-0 cursor-pointer overflow-hidden rounded-[24px] bg-[#f4f4f4] shadow-[0_2px_14px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.06] transition-[box-shadow] duration-200 hover:shadow-[0_12px_32px_rgba(0,0,0,0.1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
    >
      <div className="h-full w-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]">
        <PlayMedia item={item} />
      </div>

      {/* Hover description overlay (bottom-left white text over soft gradient) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-5 pt-12 pb-4 text-left opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <span className="block translate-y-1 text-[14.5px] leading-snug font-medium tracking-[-0.01em] text-white transition-transform duration-200 group-hover:translate-y-0">
          {item.title}
        </span>
      </div>
    </button>
  );
}

// Shared 4-way infinite pan/wheel/drag hook used by both Mix and Sort modes
function useInfinite2DPan(initialX: number, initialY: number) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef({ x: initialX, y: initialY });
  const velRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
  });

  const [view, setView] = useState({
    x: initialX,
    y: initialY,
    w: 1440,
    h: 900,
  });

  useEffect(() => {
    const syncSize = () => {
      setView((v) => ({
        ...v,
        w: window.innerWidth,
        h: window.innerHeight,
      }));
    };
    syncSize();
    window.addEventListener("resize", syncSize);
    return () => window.removeEventListener("resize", syncSize);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let rafId = 0;
    let lastSyncedX = offsetRef.current.x;
    let lastSyncedY = offsetRef.current.y;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const dx = e.shiftKey && e.deltaX === 0 ? e.deltaY : e.deltaX;
      const dy = e.shiftKey && e.deltaX === 0 ? 0 : e.deltaY;

      offsetRef.current.x += dx;
      offsetRef.current.y += dy;
      velRef.current.x = dx * 0.12;
      velRef.current.y = dy * 0.12;
    };

    const tick = () => {
      if (!dragRef.current.active) {
        if (
          Math.abs(velRef.current.x) > 0.1 ||
          Math.abs(velRef.current.y) > 0.1
        ) {
          offsetRef.current.x += velRef.current.x;
          offsetRef.current.y += velRef.current.y;
          velRef.current.x *= 0.9;
          velRef.current.y *= 0.9;
        }
      }

      if (
        Math.abs(offsetRef.current.x - lastSyncedX) > 0.25 ||
        Math.abs(offsetRef.current.y - lastSyncedY) > 0.25
      ) {
        lastSyncedX = offsetRef.current.x;
        lastSyncedY = offsetRef.current.y;
        setView((v) => ({
          ...v,
          x: lastSyncedX,
          y: lastSyncedY,
        }));
      }

      rafId = requestAnimationFrame(tick);
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    rafId = requestAnimationFrame(tick);

    return () => {
      el.removeEventListener("wheel", handleWheel);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const pointerHandlers = {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return;
      dragRef.current = {
        active: true,
        moved: false,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
      };
      velRef.current = { x: 0, y: 0 };
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current.active) return;
      const dx = dragRef.current.lastX - e.clientX;
      const dy = dragRef.current.lastY - e.clientY;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;

      if (
        Math.hypot(
          e.clientX - dragRef.current.startX,
          e.clientY - dragRef.current.startY
        ) > 6
      ) {
        dragRef.current.moved = true;
      }

      offsetRef.current.x += dx;
      offsetRef.current.y += dy;
      velRef.current.x = dx * 0.5;
      velRef.current.y = dy * 0.5;
    },
    onPointerUp: () => {
      dragRef.current.active = false;
    },
    onPointerCancel: () => {
      dragRef.current.active = false;
    },
    onPointerLeave: () => {
      dragRef.current.active = false;
    },
  };

  return { containerRef, view, dragRef, pointerHandlers };
}

function InfiniteMixCanvas({
  onSelect,
}: {
  onSelect: (item: PlayItem) => void;
}) {
  const { containerRef, view, dragRef, pointerHandlers } = useInfinite2DPan(
    140,
    60
  );

  const colStart = Math.floor(view.x / CELL_STEP) - 1;
  const colEnd = Math.floor((view.x + view.w) / CELL_STEP) + 1;
  const rowStart = Math.floor(view.y / CELL_STEP) - 1;
  const rowEnd = Math.floor((view.y + view.h) / CELL_STEP) + 1;

  const tiles: Array<{ col: number; row: number; item: PlayItem }> = [];
  for (let row = rowStart; row <= rowEnd; row++) {
    for (let col = colStart; col <= colEnd; col++) {
      tiles.push({ col, row, item: pickMixItemAt(col, row) });
    }
  }

  return (
    <div
      ref={containerRef}
      {...pointerHandlers}
      className="fixed inset-0 cursor-grab select-none overflow-hidden bg-white active:cursor-grabbing"
    >
      {tiles.map(({ col, row, item }) => (
        <PlayCard
          key={`${col}:${row}`}
          item={item}
          onClick={() => {
            if (!dragRef.current.moved) onSelect(item);
          }}
          style={{
            width: `${CARD_SIZE}px`,
            height: `${CARD_SIZE}px`,
            transform: `translate3d(${col * CELL_STEP - view.x}px, ${
              row * CELL_STEP - view.y
            }px, 0)`,
          }}
        />
      ))}
    </div>
  );
}

function InfiniteSortCanvas({
  grouped,
  onSelect,
}: {
  grouped: Array<{ category: PlayCategory; items: PlayItem[] }>;
  onSelect: (item: PlayItem) => void;
}) {
  // Start slightly offset so cards peek on the left & top edges like the reference
  const { containerRef, view, dragRef, pointerHandlers } = useInfinite2DPan(
    220,
    -140
  );

  const rowStart = Math.floor(view.y / SORT_ROW_STRIDE) - 1;
  const rowEnd = Math.floor((view.y + view.h) / SORT_ROW_STRIDE) + 1;

  const rows: number[] = [];
  for (let r = rowStart; r <= rowEnd; r++) rows.push(r);

  return (
    <div
      ref={containerRef}
      {...pointerHandlers}
      className="fixed inset-0 cursor-grab select-none overflow-hidden bg-white active:cursor-grabbing"
    >
      {rows.map((rowIdx) => {
        const group = grouped[mod(rowIdx, grouped.length)];
        const items = group.items;
        const rowTop = rowIdx * SORT_ROW_STRIDE - view.y;
        const rowOffsetX = view.x + rowIdx * 96;

        const colStart = Math.floor(rowOffsetX / CELL_STEP) - 1;
        const colEnd = Math.floor((rowOffsetX + view.w) / CELL_STEP) + 1;

        const cols: number[] = [];
        for (let c = colStart; c <= colEnd; c++) cols.push(c);

        return (
          <div
            key={rowIdx}
            style={{
              transform: `translate3d(0, ${rowTop}px, 0)`,
              height: `${SORT_HEADER_H + CARD_SIZE}px`,
            }}
            className="pointer-events-none absolute top-0 right-0 left-0"
          >
            {/* Category header stays aligned at left margin while cards pan horizontally */}
            <div className="flex items-baseline gap-2.5 px-6 sm:px-10">
              <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#0d0d0d]">
                {group.category}
              </h2>
              <span className="text-[13.5px] font-medium text-[#8c8c8c] tabular-nums">
                {items.length} pieces
              </span>
            </div>

            {/* Infinite horizontal track of cards for this category */}
            <div
              className="pointer-events-auto relative w-full"
              style={{ top: `${SORT_HEADER_H - 28}px` }}
            >
              {cols.map((colIdx) => {
                const item = items[mod(colIdx, items.length)];
                const left = colIdx * CELL_STEP - rowOffsetX;

                return (
                  <PlayCard
                    key={`${rowIdx}:${colIdx}`}
                    item={item}
                    onClick={() => {
                      if (!dragRef.current.moved) onSelect(item);
                    }}
                    style={{
                      width: `${CARD_SIZE}px`,
                      height: `${CARD_SIZE}px`,
                      transform: `translate3d(${left}px, 0, 0)`,
                    }}
                  />
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function PlayPage() {
  const [mode, setMode] = useState<PlayMode>("mix");
  const [selected, setSelected] = useState<PlayItem | null>(null);

  const grouped = useMemo(() => {
    return PLAY_CATEGORIES.map((category) => ({
      category,
      items: PLAY_ITEMS.filter((item) => item.category === category),
    })).filter((g) => g.items.length > 0);
  }, []);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-white text-[#0d0d0d]">
      <Navbar visible={true} />

      {mode === "mix" ? (
        <InfiniteMixCanvas onSelect={setSelected} />
      ) : (
        <InfiniteSortCanvas grouped={grouped} onSelect={setSelected} />
      )}

      {/* BOTTOM FLOATING PILL: Mix [Static Unbroken / Broken Sky Square] Sort */}
      <div className="fixed bottom-7 left-1/2 z-50 -translate-x-1/2">
        <div
          role="group"
          aria-label="Play layout mode"
          className="flex items-center gap-3 rounded-full bg-white/95 px-4 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.07] backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setMode("mix")}
            className={`cursor-pointer px-2 py-1 text-[14px] font-medium transition-colors ${
              mode === "mix"
                ? "text-[#0d0d0d]"
                : "text-[#8c8c8c] hover:text-[#0d0d0d]"
            }`}
          >
            Mix
          </button>

          {/* Static pixel sky (drift={0}): solid in Mix, split into 4 quadrants in Sort */}
          <button
            type="button"
            onClick={() => setMode((m) => (m === "mix" ? "sort" : "mix"))}
            aria-label={
              mode === "mix" ? "Switch to Sort view" : "Switch to Mix view"
            }
            className="relative h-9 w-9 cursor-pointer overflow-hidden rounded-[6px] bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            <SkyCanvas cell={6} drift={0} clouds={false} seedOffset={17} />

            {/* White cross-lines appear in Sort mode so the sky visually breaks into 4 pieces */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                mode === "sort"
                  ? "scale-x-100 opacity-100"
                  : "scale-x-0 opacity-0"
              }`}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                mode === "sort"
                  ? "scale-y-100 opacity-100"
                  : "scale-y-0 opacity-0"
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setMode("sort")}
            className={`cursor-pointer px-2 py-1 text-[14px] font-medium transition-colors ${
              mode === "sort"
                ? "text-[#0d0d0d]"
                : "text-[#8c8c8c] hover:text-[#0d0d0d]"
            }`}
          >
            Sort
          </button>
        </div>
      </div>

      {/* LIGHTBOX OVERLAY */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-white/98 p-6 backdrop-blur-xs"
        >
          <button
            type="button"
            onClick={() => setSelected(null)}
            aria-label="Close preview"
            className="fixed top-[76px] right-6 z-[95] flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#f4f4f4] text-[#0d0d0d] transition-transform hover:scale-105 hover:bg-[#e8e8e8] active:scale-95 sm:right-10"
          >
            <X className="h-4 w-4 stroke-[2.2]" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[80vh] w-full max-w-[540px] flex-col items-start"
          >
            <div className="max-h-[68vh] w-full overflow-hidden rounded-[24px] bg-[#f4f4f4] shadow-[0_18px_50px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.06]">
              <PlayMedia
                item={selected}
                controls={selected.type === "video"}
                className="max-h-[68vh] object-contain"
              />
            </div>

            <h3 className="mt-4 text-[18px] font-semibold tracking-[-0.015em] text-[#0d0d0d]">
              {selected.title}
            </h3>
          </div>
        </div>
      )}
    </div>
  );
}