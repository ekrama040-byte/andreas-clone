"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface CaseStudy {
  id: string;
  image: string;
  tags: string[];
  title: string;
  subtitle: string;
  href: string;
  darkBg?: boolean;
}

const CASE_STUDIES: CaseStudy[] = [
  {
    id: "cheval",
    image: "/case_1.png",
    tags: ["Design tool", "Design engineering", "AI"],
    title: "Product prototyping made 90% faster and more traceable for teamwork",
    subtitle: "Cheval Studio, my own prototyping tool",
    href: "/work/design-studio",
  },
  {
    id: "cal-discover",
    image: "/case_2.png",
    tags: ["Product design", "Search", "Marketplace"],
    title: "A search bar that cut booking from 9 taps to 4",
    subtitle: "Cal.com Discover, two weeks in November 2026",
    href: "/work/cal-discover",
  },
  {
    id: "schneider",
    image: "/case_3.png",
    tags: ["Product design", "Data visualisation", "Energy"],
    title: "A dashboard redesign that made $172M in 3 weeks",
    subtitle: "Schneider Electric, ADIPEC",
    href: "/work/schneider",
    darkBg: true,
  },
];

// Right-column 2x9 video grid (18 videos): public/case_1.mp4 ... public/case_18.mp4
const SHOWCASE_VIDEOS = Array.from({ length: 18 }, (_, i) => ({
  id: i + 1,
  src: `/case_${i + 1}.mp4`,
  label: `Experiment ${i + 1}`,
}));

export function WorkSection() {
  return (
    <section
      id="work"
      className="relative z-20 mx-auto -mt-20 max-w-[1360px] px-6 pb-28 sm:px-10"
    >
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.38fr_1fr] lg:gap-10">
        {/* LEFT COLUMN: 3 Large Featured Case Studies (Images -> Case Study Pages) */}
        <div className="flex flex-col gap-16">
          {CASE_STUDIES.map((study) => (
            <Link
              key={study.id}
              href={study.href}
              className="group block focus:outline-none"
            >
              {/* Preview Card */}
              <div
                className={`relative aspect-[16/10.5] w-full overflow-hidden rounded-[24px] border border-black/[0.06] shadow-[0_2px_20px_rgba(0,0,0,0.03)] transition-shadow duration-500 group-hover:shadow-[0_14px_40px_rgba(0,0,0,0.08)] ${
                  study.darkBg ? "bg-[#0d1112]" : "bg-[#f5f7fa]"
                }`}
              >
                <img
                  src={study.image}
                  alt={study.title}
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]"
                />

                {/* Top-right circular arrow that morphs into "View ↗" pill on hover */}
                <div className="absolute top-4 right-4 z-10 flex h-10 items-center justify-end overflow-hidden rounded-full bg-[#0d0d0d] px-2.5 text-white shadow-[0_4px_14px_rgba(0,0,0,0.2)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:px-4">
                  <span className="max-w-0 overflow-hidden whitespace-nowrap text-[13px] font-medium opacity-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:mr-1.5 group-hover:max-w-[44px] group-hover:opacity-100">
                    View
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 stroke-[2.2] transition-transform duration-300 group-hover:translate-x-[1px] group-hover:-translate-y-[1px]" />
                </div>
              </div>

              {/* Metadata below card */}
              <div className="mt-5 px-1">
                <div className="flex flex-wrap items-center gap-3 text-[13px] font-normal text-[#737373]">
                  {study.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>

                <h2 className="mt-2.5 max-w-[92%] font-sans text-[26px] leading-[1.2] font-normal tracking-[-0.025em] text-[#0d0d0d] transition-colors group-hover:text-black sm:text-[31px]">
                  {study.title}
                </h2>

                <p className="mt-2 text-[14px] text-[#737373]">
                  {study.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* RIGHT COLUMN: 2-Column Video Grid (case_1.mp4 .. case_18.mp4) */}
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
    </section>
  );
}