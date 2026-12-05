"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

interface TasteNote {
  slug: string;
  date: string;
  titleLines: [string, string];
  number: string;
  tilt: string;
  palette: [string, string, string, string];
  accentText: string;
  seed: number;
}

const NOTES: TasteNote[] = [
  {
    slug: "write-down-how-you-work",
    date: "2026-12",
    titleLines: ["Write", "it down"],
    number: "11",
    tilt: "-1.6deg",
    palette: ["#FF4DA6", "#FF8AC7", "#FFC7E5", "#FFF0F8"],
    accentText: "#D63384",
    seed: 11,
  },
  {
    slug: "boil-the-ocean",
    date: "2026-12",
    titleLines: ["Boil", "the ocean"],
    number: "10",
    tilt: "1.4deg",
    palette: ["#FF8C1A", "#FFB35C", "#FFD8A8", "#FFF4E6"],
    accentText: "#D97706",
    seed: 27,
  },
  {
    slug: "dig-anyway",
    date: "2026-11",
    titleLines: ["Dig", "anyway"],
    number: "09",
    tilt: "-1.2deg",
    palette: ["#0099FF", "#52C4FF", "#A8E2FF", "#EDF8FF"],
    accentText: "#0088E6",
    seed: 43,
  },
  {
    slug: "mind-the-holes",
    date: "2026-11",
    titleLines: ["Mind", "the holes"],
    number: "08",
    tilt: "1.7deg",
    palette: ["#22C55E", "#6EE79A", "#BBF7D0", "#ECFDF5"],
    accentText: "#16A34A",
    seed: 61,
  },
  {
    slug: "the-cooldown",
    date: "2026-11",
    titleLines: ["The", "cooldown"],
    number: "07",
    tilt: "-1.4deg",
    palette: ["#7C3AED", "#A78BFA", "#DDD6FE", "#F5F3FF"],
    accentText: "#6D28D9",
    seed: 79,
  },
];

function StampArtwork({
  palette,
  seed,
}: {
  palette: [string, string, string, string];
  seed: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 240;
    const grid = 24;
    const cell = size / grid;
    canvas.width = size;
    canvas.height = size;

    const hash = (x: number, y: number) => {
      const n = Math.sin((x + seed) * 127.1 + (y + seed) * 311.7) * 43758.5453;
      return n - Math.floor(n);
    };

    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        const nx = c / grid;
        const ny = r / grid;
        const ridge =
          0.45 +
          0.18 * Math.sin(nx * Math.PI * 2.1 + seed) +
          0.1 * Math.cos(nx * Math.PI * 4.3 - seed);
        const dither = (hash(c, r) - 0.5) * 0.14;
        const v = ny - ridge + dither;

        if (v < -0.18) ctx.fillStyle = palette[0];
        else if (v < 0.02) ctx.fillStyle = palette[1];
        else if (v < 0.22) ctx.fillStyle = palette[2];
        else ctx.fillStyle = palette[3];

        if (
          r === Math.floor(grid * 0.68) &&
          c >= Math.floor(grid * 0.42) &&
          c <= Math.floor(grid * 0.56)
        ) {
          ctx.fillStyle = palette[0];
        }

        ctx.fillRect(c * cell, r * cell, cell + 0.5, cell + 0.5);
      }
    }
  }, [palette, seed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="block aspect-square w-full rounded-[2px]"
    />
  );
}

export function TasteNotesSection() {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollButtons = () => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, []);

  const scrollByCard = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 360, behavior: "smooth" });
  };

  return (
    <section
      id="writing"
      className="relative z-10 mx-auto -mt-10 max-w-[1360px] bg-white px-6 pt-0 pb-24 sm:-mt-16 sm:px-10"
    >
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <h2 className="font-sans text-[clamp(2.8rem,5.5vw,4.5rem)] leading-none font-medium tracking-[-0.035em] text-[#0d0d0d]">
          Taste notes
        </h2>

        <div className="max-w-[360px]">
          <p className="text-[15px] leading-[1.5] text-[#525252] sm:text-[16px]">
            Writing on design, culture, and how I view the world.
          </p>

          <a
            href="#writing"
            className="group mt-5 inline-flex items-center gap-2 focus:outline-none"
          >
            <span className="rounded-full bg-[#0d0d0d] px-5 py-2.5 text-[14px] font-medium text-white transition-transform group-hover:scale-[1.02]">
              More writing
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0d0d0d] text-white transition-transform group-hover:scale-105 group-hover:rotate-12">
              <ArrowUpRight className="h-4 w-4 stroke-[2.2]" />
            </span>
          </a>
        </div>
      </div>

      {/* Horizontal Carousel with Left / Right Arrow Buttons */}
      <div className="relative mt-14">
        <ul
          ref={trackRef}
          onScroll={updateScrollButtons}
          className="no-scrollbar flex gap-8 overflow-x-auto px-2 py-6 scroll-smooth"
        >
          {NOTES.map((note) => (
            <li
              key={note.slug}
              className="w-[290px] shrink-0 sm:w-[320px] lg:w-[340px]"
            >
              <a
                href={`#${note.slug}`}
                style={{ "--tilt": note.tilt } as React.CSSProperties}
                className="stamp-card group block focus:outline-none"
              >
                <div className="stamp-paper relative bg-white p-4 shadow-[0_10px_30px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.05] transition-shadow duration-200 group-hover:shadow-[0_18px_40px_rgba(0,0,0,0.12)]">
                  <StampArtwork palette={note.palette} seed={note.seed} />

                  <div className="mt-4 flex items-end justify-between gap-2 px-0.5 pb-1">
                    <div>
                      <span
                        style={{ color: note.accentText }}
                        className="block font-mono text-[11px] opacity-75"
                      >
                        {note.date}
                      </span>
                      <h3
                        style={{ color: note.accentText }}
                        className="mt-0.5 font-serif text-[26px] leading-[1.02] italic"
                      >
                        <span className="block">{note.titleLines[0]}</span>
                        <span className="block">{note.titleLines[1]}</span>
                      </h3>
                    </div>

                    <span
                      style={{ color: note.accentText }}
                      className="font-mono text-[22px] leading-none font-normal opacity-80"
                    >
                      {note.number}
                    </span>
                  </div>
                </div>
              </a>
            </li>
          ))}
        </ul>

        {/* Left Arrow */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Previous notes"
            className="absolute top-1/2 left-2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#0d0d0d] shadow-[0_6px_24px_rgba(0,0,0,0.14)] ring-1 ring-black/[0.06] transition-transform hover:scale-105 active:scale-95"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        )}

        {/* Right Arrow */}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Next notes"
            className="absolute top-1/2 right-2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#0d0d0d] shadow-[0_6px_24px_rgba(0,0,0,0.14)] ring-1 ring-black/[0.06] transition-transform hover:scale-105 active:scale-95"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        )}
      </div>

      <style jsx>{`
        .no-scrollbar {
          scrollbar-width: none;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .stamp-card {
          transform: rotate(var(--tilt));
          transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .stamp-card:hover {
          transform: rotate(0deg) translateY(-8px) scale(1.02);
        }
        .stamp-paper {
          background-image: radial-gradient(circle, transparent 4px, #ffffff 4.5px);
          background-size: 16px 16px;
          background-position: -8px -8px;
        }
      `}</style>
    </section>
  );
}