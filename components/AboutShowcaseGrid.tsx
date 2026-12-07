"use client";

import { useState } from "react";
import { Pause, Play, SkipForward } from "lucide-react";
import { useSkyTheme } from "@/components/SkyThemeContext";

const HORSE_PATH =
  "M9.29116 0.0272083C9.42217 -0.0531878 9.587 0.0557584 9.5646 0.207872L9.4767 0.804552C9.45612 0.946414 9.61877 1.04135 9.73256 0.953966L10.8898 0.0652943C11.0134 -0.0292278 11.1912 0.06617 11.1808 0.221544L11.1134 1.23424C11.1052 1.35849 11.1683 1.47645 11.2736 1.54381C13.3379 2.86506 13.9644 5.08507 14.5021 8.11608C14.5302 8.27431 14.6658 8.39045 14.8263 8.39049H20.2843C20.7596 8.39059 21.276 8.67581 21.7824 9.12682C22.2892 9.57833 22.7886 10.1971 23.2277 10.8671C23.6669 11.5371 24.0471 12.2597 24.3175 12.9169C24.5877 13.5736 24.7492 14.1672 24.7492 14.5809C24.7491 15.3511 24.5303 15.7315 24.2951 15.9169C24.0609 16.1011 23.8122 16.0905 23.7521 16.0848C23.7435 16.084 23.7349 16.0839 23.7267 16.0838H19.6798C19.6052 16.0838 19.5497 16.0181 19.5255 15.9452C19.5014 15.8721 19.5055 15.7841 19.5587 15.7333C19.9361 15.3728 20.4523 14.6774 20.6574 13.4608C20.7423 12.9568 20.6679 12.5647 20.508 12.2938C20.3479 12.023 20.1013 11.8725 19.8419 11.8495C19.3244 11.8039 18.7441 12.2675 18.6857 13.3241C18.582 15.2001 18.662 19.0292 18.6818 19.8856C18.6838 19.9873 18.6015 20.0682 18.5001 20.0682H15.7453C15.6453 20.0682 15.5638 19.9874 15.5636 19.8876V15.1991C15.5636 15.111 15.4925 15.0392 15.4044 15.0389H14.7111C14.6229 15.0391 14.552 15.1092 14.5519 15.1971V19.8876C14.5518 19.9875 14.4702 20.0682 14.3703 20.0682H11.0949C10.9804 20.068 10.8951 19.9626 10.9181 19.8505L11.8673 15.2313C11.8877 15.1323 11.812 15.0393 11.7111 15.0389H9.03237C8.9441 15.0389 8.87221 15.1108 8.87221 15.1991V15.9422C8.87233 16.0144 8.92078 16.0777 8.99038 16.0965L10.2082 16.4227C10.2872 16.444 10.3428 16.5157 10.3429 16.5975V18.5184C10.3429 18.6184 10.2612 18.7 10.1613 18.7001H6.49624C6.39623 18.7001 6.31465 18.6184 6.3146 18.5184V15.6229C6.3146 15.4968 6.14303 15.4594 6.09096 15.5741L4.15639 19.8612C4.09956 19.9871 3.97418 20.0681 3.83608 20.0682H0.180807C0.0451768 20.0679 -0.0419036 19.924 0.0206503 19.8036L7.2521 5.88561C7.30736 5.77924 7.23033 5.65229 7.11049 5.65221H4.70131C4.61168 5.65221 4.53739 5.58666 4.5226 5.50182L4.51967 5.46471L4.6476 1.60729C4.65089 1.50973 4.73066 1.43256 4.82827 1.43248H6.95913C6.98855 1.43246 7.01802 1.42441 7.04311 1.40904L9.29116 0.0272083ZM8.23256 2.33776C8.04454 2.33796 7.89192 2.49054 7.89174 2.67858C7.89174 2.86676 8.04443 3.01919 8.23256 3.0194C8.42088 3.0194 8.57436 2.86689 8.57436 2.67858C8.57419 2.49041 8.42077 2.33776 8.23256 2.33776Z";

// Cards 3–7: each has [front, backLeft, backRight] stored in /public
const STACK_CARDS = [
  {
    id: "community",
    caption: "Community is why I do things, can't wait to meet you too!",
    photos: ["/about_2.png", "/about_1.png", "/about_3.png"] as const,
  },
  {
    id: "marathon",
    caption: "My time on marathon was 4:36:22, performative ik :)",
    photos: ["/about_5.png", "/about_4.png", "/about_6.png"] as const,
  },
  {
    id: "style",
    caption: "When not designing I love lookin good!",
    photos: ["/about_8.png", "/about_7.png", "/about_9.png"] as const,
  },
  {
    id: "travel",
    caption: "I love broadening my horizons through travel <3",
    photos: ["/about_11.png", "/about_10.png", "/about_12.png"] as const,
  },
  {
    id: "foodie",
    caption: "I'm also a big foodie ofc :)",
    photos: ["/about_14.png", "/about_13.png", "/about_15.png"] as const,
  },
];

const CD_TRACKS = [
  { title: "Seoul Rain", artist: "Night Walk" },
  { title: "Blue Sky Tape", artist: "Cheval FM" },
  { title: "4:36 Pace", artist: "Morning Run" },
];

function PhotoStackCard({
  photos,
  caption,
}: {
  photos: readonly [string, string, string];
  caption: string;
}) {
  const [front, backLeft, backRight] = photos;

  return (
    <div className="group relative flex aspect-[1/1.02] flex-col items-center justify-between overflow-hidden rounded-[24px] bg-[#f5f5f5] px-6 pt-8 pb-6 ring-1 ring-black/[0.04]">
      {/* 3-Photo Fan-Out Stage */}
      <div className="relative flex w-full flex-1 items-center justify-center">
        {/* Back-Left Photo */}
        <div className="absolute h-[78%] w-[46%] overflow-hidden rounded-[14px] bg-[#e5e5e5] shadow-[0_8px_22px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.06] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] -translate-x-5 translate-y-1.5 -rotate-[4deg] scale-[0.92] group-hover:-translate-x-[62%] group-hover:translate-y-2 group-hover:-rotate-[11deg] group-hover:scale-[0.94]">
          <img
            src={backLeft}
            alt=""
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>

        {/* Back-Right Photo */}
        <div className="absolute h-[78%] w-[46%] overflow-hidden rounded-[14px] bg-[#e5e5e5] shadow-[0_8px_22px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.06] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] translate-x-5 translate-y-1.5 rotate-[4deg] scale-[0.92] group-hover:translate-x-[62%] group-hover:translate-y-2 group-hover:rotate-[11deg] group-hover:scale-[0.94]">
          <img
            src={backRight}
            alt=""
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>

        {/* Front Center Photo */}
        <div className="relative z-10 h-[82%] w-[50%] overflow-hidden rounded-[14px] bg-[#dcdcdc] shadow-[0_14px_32px_rgba(0,0,0,0.16)] ring-1 ring-black/[0.08] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:scale-[1.03]">
          <img
            src={front}
            alt={caption}
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>
      </div>

      <p className="mt-4 max-w-[260px] text-center text-[12.5px] leading-[1.4] text-[#737373]">
        {caption}
      </p>
    </div>
  );
}

export function AboutShowcaseGrid() {
  const { palette } = useSkyTheme();
  const [playing, setPlaying] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);

  const track = CD_TRACKS[trackIdx];

  return (
    <section
      aria-label="Life and artifacts"
      className="mt-20 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {/* CARD 1: Portrait + Postage Stamp + Yellow Sticky Note */}
      <div className="group relative flex aspect-[1/1.02] items-center justify-center overflow-hidden rounded-[24px] bg-[#f5f5f5] p-6 ring-1 ring-black/[0.04]">
        <div className="relative h-[68%] w-[64%]">
          <div className="h-full w-full overflow-hidden rounded-[12px] bg-[#7cc4fa] shadow-[0_12px_28px_rgba(0,0,0,0.1)]">
            <img
              src="/about_1.jpg"
              alt="Andreas portrait"
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>

          {/* Postage Stamp (top-right, synced to Visitor Pass ink) */}
          <div
            style={{ backgroundColor: palette.deep }}
            className="absolute -top-3 -right-3 flex h-12 w-11 rotate-[8deg] flex-col items-center justify-center rounded-[3px] border-[3px] border-dotted border-white text-white shadow-md transition-transform duration-300 group-hover:rotate-[14deg]"
          >
            <span className="text-[7px] font-semibold tracking-wider uppercase opacity-90">
              AIR
            </span>
            <span className="text-[9px] font-bold">2026</span>
          </div>

          {/* Yellow Sticky Note (bottom-left) */}
          <div className="absolute -bottom-7 -left-7 w-[150px] -rotate-[7deg] rounded-[2px] bg-[#FCE883] p-3.5 shadow-[0_10px_24px_rgba(0,0,0,0.12)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:-rotate-[4deg]">
            <p className="font-serif text-[13px] leading-[1.3] italic text-[#3d3514]">
              Designer, ENFP and community builder with happy dog personality :)
            </p>
          </div>
        </div>
      </div>

      {/* CARD 2: 3D Digital Creative Talent Award Cube */}
      <div className="group relative flex aspect-[1/1.02] flex-col items-center justify-between overflow-hidden rounded-[24px] bg-[#f5f5f5] px-6 pt-8 pb-6 ring-1 ring-black/[0.04]">
        <div
          className="flex flex-1 items-center justify-center"
          style={{ perspective: "700px" }}
        >
          <div
            className="relative h-[126px] w-[126px] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [transform-style:preserve-3d] [transform:rotateX(-24deg)_rotateY(34deg)] group-hover:[transform:rotateX(-18deg)_rotateY(-22deg)]"
          >
            {/* Front Face */}
            <div className="absolute inset-0 flex items-center justify-center bg-[#181818] [transform:translateZ(63px)]">
              <svg
                viewBox="0 0 64 64"
                className="h-14 w-14 text-[#EF233C]"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M28 6h8v20l14-14 6 6-14 14h20v8H42l14 14-6 6-14-14v20h-8V46L14 60l-6-6 14-14H2v-8h20L8 18l6-6 14 14V6z" />
              </svg>
            </div>
            {/* Right Face */}
            <div className="absolute inset-0 bg-[#262626] [transform:rotateY(90deg)_translateZ(63px)]" />
            {/* Left Face */}
            <div className="absolute inset-0 bg-[#111111] [transform:rotateY(-90deg)_translateZ(63px)]" />
            {/* Top Face */}
            <div className="absolute inset-0 flex items-center justify-center bg-[#323232] p-3 text-center [transform:rotateX(90deg)_translateZ(63px)]">
              <span className="font-mono text-[8px] leading-tight font-semibold tracking-wider text-white/80 uppercase">
                Digital Creative Talent Awards 2026
              </span>
            </div>
          </div>
        </div>

        <p className="mt-4 text-center text-[12.5px] leading-[1.4] text-[#737373]">
          Winner of Digital Creative Talent Awards 2026
        </p>
      </div>

      {/* CARDS 3, 4, 5, 6, 7: Five 3-Photo Hover Fan-Out Stacks */}
      {STACK_CARDS.map((card) => (
        <PhotoStackCard
          key={card.id}
          photos={card.photos}
          caption={card.caption}
        />
      ))}

      {/* CARD 8: Cheval Horse Logomark (synced to Visitor Pass ink) */}
      <div className="group relative flex aspect-[1/1.02] flex-col items-center justify-between overflow-hidden rounded-[24px] bg-[#f5f5f5] px-6 pt-8 pb-6 ring-1 ring-black/[0.04]">
        <div className="flex flex-1 items-center justify-center">
          <svg
            viewBox="0 0 25 21"
            style={{ color: palette.deep }}
            className="h-24 w-28 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:scale-105"
            fill="currentColor"
            aria-label="Cheval horse logomark"
          >
            <path d={HORSE_PATH} />
          </svg>
        </div>

        <p className="mt-4 max-w-[270px] text-center text-[12.5px] leading-[1.4] text-[#737373]">
          Horse logomark Cheval comes from my Chinese zodiac sign 壬午 (rén-wǔ).
          Calm on top, force underneath.
        </p>
      </div>

      {/* CARD 9: Interactive Hardware CD Player */}
      <div className="relative flex aspect-[1/1.02] flex-col items-center justify-between overflow-hidden rounded-[24px] bg-[#f5f5f5] p-5 ring-1 ring-black/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
        {/* Perforated Dot Grid + Spinning CD */}
        <div
          className="relative flex w-full flex-1 items-center justify-center rounded-2xl"
          style={{
            backgroundImage:
              "radial-gradient(rgba(0,0,0,0.16) 1.4px, transparent 1.4px)",
            backgroundSize: "10px 10px",
          }}
        >
          <div
            className="relative flex h-[176px] w-[176px] items-center justify-center rounded-full border border-black/[0.08] shadow-[0_10px_26px_rgba(0,0,0,0.1)]"
            style={{
              background: `conic-gradient(from 40deg, #ffffff, #e8f4ff, #ffffff, ${palette.mid}55, #ffffff, #e5e7eb, #ffffff)`,
              animation: playing ? "spin 6s linear infinite" : "none",
            }}
          >
            <div className="h-12 w-12 rounded-full border border-black/10 bg-white/90 shadow-inner" />
            <div className="absolute h-5 w-5 rounded-full bg-[#e5e5e5] ring-1 ring-black/10" />
          </div>
        </div>

        {/* Bottom Controls: Play/Pause + LCD + Next Track */}
        <div className="mt-4 flex w-full items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause" : "Play"}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white text-[#404040] shadow-[0_2px_8px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.06] transition-transform active:scale-95"
          >
            {playing ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="ml-0.5 h-4 w-4" />
            )}
          </button>

          <div className="flex h-11 flex-1 flex-col items-center justify-center rounded-lg bg-[#141414] px-3 text-center shadow-inner">
            <span className="truncate font-mono text-[10.5px] font-medium text-white/90">
              {track.title}
            </span>
            <span className="truncate font-mono text-[9px] text-white/50">
              {playing ? `Playing · ${track.artist}` : track.artist}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setTrackIdx((i) => (i + 1) % CD_TRACKS.length)}
            aria-label="Next track"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white text-[#404040] shadow-[0_2px_8px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.06] transition-transform active:scale-95"
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}