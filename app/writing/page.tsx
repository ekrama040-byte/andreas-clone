"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Dices } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { FooterSection } from "@/components/FooterSection";
import { NoteArtCanvas } from "@/components/NoteArtCanvas";
import { useSkyTheme } from "@/components/SkyThemeContext";
import {
  NOTE_PALETTES,
  TASTE_NOTES,
  type NoteCategory,
} from "@/lib/notesData";

type FilterId = "All" | NoteCategory;

export default function WritingPage() {
  const { palette } = useSkyTheme();
  const [activeFilter, setActiveFilter] = useState<FilterId>("All");
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [randomSlug, setRandomSlug] = useState<string>(TASTE_NOTES[1].slug);

  const counts = useMemo(
    () => ({
      All: TASTE_NOTES.length,
      Culture: TASTE_NOTES.filter((n) => n.category === "Culture").length,
      Wayfinding: TASTE_NOTES.filter((n) => n.category === "Wayfinding").length,
      Interaction: TASTE_NOTES.filter((n) => n.category === "Interaction")
        .length,
    }),
    []
  );

  const visibleNotes = useMemo(() => {
    if (activeFilter === "All") return TASTE_NOTES;
    return TASTE_NOTES.filter((n) => n.category === activeFilter);
  }, [activeFilter]);

  const pickNextRandom = () => {
    const pool = visibleNotes.length > 0 ? visibleNotes : TASTE_NOTES;
    const next = pool[Math.floor(Math.random() * pool.length)];
    if (next) setRandomSlug(next.slug);
  };

  return (
    <div className="min-h-screen w-full bg-white text-[#0d0d0d]">
      <Navbar visible={true} />

      <main className="mx-auto max-w-[1264px] px-6 pt-32 pb-24 sm:px-10 sm:pt-36">
        {/* Top Filter Pills + "Take me there" Randomizer */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter notes"
            className="flex flex-wrap items-center gap-2"
          >
            {(
              [
                { id: "All", label: "All", count: counts.All },
                { id: "Culture", label: "Culture", count: counts.Culture },
                {
                  id: "Wayfinding",
                  label: "Wayfinding",
                  count: counts.Wayfinding,
                },
                {
                  id: "Interaction",
                  label: "Interaction",
                  count: counts.Interaction,
                },
              ] as const
            ).map((tab) => {
              const active = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveFilter(tab.id)}
                  style={
                    active
                      ? { backgroundColor: palette.tint, color: palette.ink }
                      : undefined
                  }
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-[13.5px] font-medium transition-colors ${
                    active
                      ? "ring-1 ring-black/[0.04]"
                      : "bg-[#f5f5f5] text-[#262626] hover:bg-[#ededed]"
                  }`}
                >
                  {tab.id === "Culture" && (
                    <svg
                      viewBox="0 0 14 14"
                      fill="currentColor"
                      className="h-3.5 w-3.5 opacity-60"
                      aria-hidden="true"
                    >
                      <rect x="2" y="2" width="2" height="10" rx="0.5" />
                      <rect x="6" y="2" width="2" height="10" rx="0.5" />
                      <rect x="10" y="2" width="2" height="10" rx="0.5" />
                    </svg>
                  )}
                  {tab.id === "Wayfinding" && (
                    <svg
                      viewBox="0 0 14 14"
                      fill="currentColor"
                      className="h-3.5 w-3.5 opacity-60"
                      aria-hidden="true"
                    >
                      <rect x="2" y="2" width="4" height="4" rx="0.7" />
                      <rect x="8" y="2" width="4" height="4" rx="0.7" />
                      <rect x="2" y="8" width="4" height="4" rx="0.7" />
                      <rect x="8" y="8" width="4" height="4" rx="0.7" />
                    </svg>
                  )}
                  {tab.id === "Interaction" && (
                    <svg
                      viewBox="0 0 14 14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      className="h-3.5 w-3.5 opacity-60"
                      aria-hidden="true"
                    >
                      <circle cx="7" cy="7" r="4.2" />
                    </svg>
                  )}
                  <span>{tab.label}</span>
                  <span
                    className={`tabular-nums ${
                      active ? "opacity-80" : "text-[#8c8c8c]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <Link
            href={`/writing/${randomSlug}`}
            onMouseEnter={pickNextRandom}
            className="inline-flex items-center gap-2 rounded-xl bg-[#f5f5f5] px-4 py-2 text-[13.5px] font-medium text-[#171717] transition-colors hover:bg-[#eaeaea]"
          >
            <Dices className="h-4 w-4 text-[#404040]" />
            <span>Take me there</span>
          </Link>
        </div>

        {/* 4-Column Note Grid with Sibling Blur-Focus on Hover */}
        <section
          aria-label="Taste Notes"
          className="mt-10 grid grid-cols-1 gap-x-9 gap-y-14 sm:grid-cols-2 lg:grid-cols-4"
        >
          {visibleNotes.map((note) => {
            const accent = NOTE_PALETTES[note.tone].deep;
            const isDimmed = hoveredSlug !== null && hoveredSlug !== note.slug;

            return (
              <Link
                key={note.slug}
                href={`/writing/${note.slug}`}
                onMouseEnter={() => setHoveredSlug(note.slug)}
                onMouseLeave={() => setHoveredSlug(null)}
                onFocus={() => setHoveredSlug(note.slug)}
                onBlur={() => setHoveredSlug(null)}
                className={`group block transition-[opacity,filter,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none ${
                  isDimmed
                    ? "opacity-45 blur-[5px]"
                    : "opacity-100 blur-0"
                }`}
              >
                {/* 1:1 Pixel Dither Artwork */}
                <div className="overflow-hidden bg-white transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.015]">
                  <NoteArtCanvas
                    tone={note.tone}
                    scene={note.scene}
                    seed={note.seed}
                  />
                </div>

                {/* Metadata Footer: Date + 2-line Italic Title + Large Index */}
                <div
                  style={{ color: accent }}
                  className="mt-7 flex items-end justify-between gap-3"
                >
                  <div>
                    <time className="block font-sans text-[11px] font-medium tracking-[0.01em] tabular-nums opacity-85">
                      {note.date}
                    </time>
                    <h2 className="mt-1 font-serif text-[23px] leading-[1.04] italic font-normal tracking-[-0.015em]">
                      <span className="block">{note.lines[0]}</span>
                      <span className="block">{note.lines[1]}</span>
                    </h2>
                  </div>

                  <span className="font-sans text-[32px] leading-none font-normal tracking-[-0.03em] tabular-nums">
                    {note.number}
                  </span>
                </div>
              </Link>
            );
          })}
        </section>
      </main>

      <FooterSection />
    </div>
  );
}