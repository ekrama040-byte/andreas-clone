"use client";

import Link from "next/link";

export function RightEdgeRail() {
  return (
    <div
      aria-label="Quick edge navigation"
      className="fixed top-1/2 right-0 z-30 hidden -translate-y-1/2 flex-col items-center gap-6 border-l border-black/[0.06] bg-white/80 px-2 py-4 backdrop-blur-xs md:flex"
    >
      <Link
        href="/work"
        className="text-[13px] font-bold tracking-tight text-[#0d0d0d] transition-opacity hover:opacity-60"
      >
        W.
      </Link>
      <a
        href="#impact"
        style={{ writingMode: "vertical-rl" }}
        className="text-[11px] font-medium tracking-wide text-[#525252] transition-colors hover:text-[#0d0d0d]"
      >
        Honors
      </a>
    </div>
  );
}