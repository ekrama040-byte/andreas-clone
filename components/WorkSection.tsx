"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SkyCanvas } from "@/components/SkyCanvas";

export interface CaseStudy {
  id: string;
  image: string;
  tags: string[];
  title: string;
  subtitle: string;
  href: string;
  frameType: "sky" | "light" | "dark";
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: "design-studio",
    image: "/case_1.png",
    tags: ["Design tool", "Design engineering", "AI"],
    title: "Product prototyping made 90% faster and more traceable for teamwork",
    subtitle: "Cheval Studio, my own prototyping tool",
    href: "/work/design-studio",
    frameType: "sky",
  },
  {
    id: "cal-discover",
    image: "/case_2.png",
    tags: ["Product design", "Search", "Marketplace"],
    title: "A search bar that cut booking from 9 taps to 4",
    subtitle: "Cal.com Discover, two weeks in November 2026",
    href: "/work/cal-discover",
    frameType: "light",
  },
  {
    id: "schneider",
    image: "/case_3.png",
    tags: ["Product design", "Data visualisation", "Energy"],
    title: "A dashboard redesign that made $172M in 3 weeks",
    subtitle: "Schneider Electric, ADIPEC",
    href: "/work/schneider",
    frameType: "dark",
  },
];

export const SHOWCASE_VIDEOS = Array.from({ length: 18 }, (_, i) => ({
  id: i + 1,
  src: `/case_${i + 1}.mp4`,
  label: `Experiment ${i + 1}`,
}));

export function WorkGridContent() {
  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.38fr_1fr] lg:gap-10">
      {/* LEFT COLUMN: Featured Case Studies */}
      <div className="flex flex-col gap-16">
        {CASE_STUDIES.map((study) => {
          const outerBgClass =
            study.frameType === "dark"
              ? "bg-[#151B19] border-white/[0.08]"
              : study.frameType === "light"
                ? "bg-[#F2F2F2] border-black/[0.06]"
                : "bg-[var(--sky-tint,#E8F6FF)] border-black/[0.06]";

          const innerWindowClass =
            study.frameType === "dark"
              ? "border-t border-l border-white/[0.1] bg-[#0d1112]"
              : "border-t border-l border-black/[0.07] bg-white";

          return (
            <Link
              key={study.id}
              href={study.href}
              className="group block focus:outline-none"
            >
              <div
                className={`relative aspect-[16/10.5] w-full overflow-hidden rounded-[24px] border pt-8 pl-7 shadow-[0_2px_20px_rgba(0,0,0,0.03)] transition-shadow duration-500 group-hover:shadow-[0_14px_40px_rgba(0,0,0,0.08)] sm:pt-10 sm:pl-9 ${outerBgClass}`}
              >
             {study.frameType === "sky" && (
             <div
              className="pointer-events-none absolute inset-0"
                style={{
                 clipPath:
                "polygon(0 0, 100% 0, 100% 56px, 56px 56px, 56px 100%, 0 100%)",
                 }}
                >
               <SkyCanvas cell={22} drift={40} clouds={false} seedOffset={12} />
               </div>
              )}
                

                {/* Inset Screenshot Window (top + left margin, flush right + bottom) */}
                <div
                  className={`relative z-10 h-full w-full overflow-hidden rounded-tl-[16px] shadow-[0_8px_30px_rgba(0,0,0,0.08)] ${innerWindowClass}`}
                >
                  <img
                    src={study.image}
                    alt={study.title}
                    className="h-full w-full object-cover object-left-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]"
                  />
                </div>

                {/* Top-Right Hover "View ↗" Pill */}
                <div className="absolute top-3.5 right-3.5 z-20 flex h-9 items-center justify-end overflow-hidden rounded-full bg-[#0d0d0d] px-2.5 text-white shadow-[0_4px_14px_rgba(0,0,0,0.22)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:px-4">
                  <span className="max-w-0 overflow-hidden whitespace-nowrap text-[13px] font-medium opacity-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:mr-1.5 group-hover:max-w-[44px] group-hover:opacity-100">
                    View
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 stroke-[2.2] transition-transform duration-300 group-hover:translate-x-[1px] group-hover:-translate-y-[1px]" />
                </div>
              </div>

              <div className="mt-5 px-1">
                <div className="flex flex-wrap items-center gap-3 text-[13px] font-normal text-[#737373]">
                  {study.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>

                <h3 className="mt-2.5 max-w-[92%] font-sans text-[26px] leading-[1.2] font-normal tracking-[-0.025em] text-[#0d0d0d] transition-colors group-hover:text-black sm:text-[31px]">
                  {study.title}
                </h3>

                <p className="mt-2 text-[14px] text-[#737373]">
                  {study.subtitle}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* RIGHT COLUMN: 18 Video Tiles */}
      <div className="grid grid-cols-2 gap-4">
        {SHOWCASE_VIDEOS.map((video) => (
          <div
            key={video.id}
            className="group relative aspect-[4/3.1] overflow-hidden rounded-[20px] border border-black/[0.06] bg-[#f4f5f7] shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(0,0,0,0.08)]"
          >
            <video
              src={video.src}
              aria-label={video.label}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function WorkSection() {
  return (
    <section
      id="work"
      className="relative mx-auto max-w-[1360px] bg-white px-6 pt-6 pb-24 sm:px-10"
    >
      <WorkGridContent />
    </section>
  );
}