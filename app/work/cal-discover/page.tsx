"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  Eye,
  Heart,
  MapPin,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { PageMinimizeTransition } from "@/components/PageMinimizeTransition";
import {
  ConnectedSectionRail,
  type RailGroup,
} from "@/components/ConnectedSectionRail";

const RAIL_GROUPS: RailGroup[] = [
  {
    items: [
      { id: "overview", label: "Overview" },
      { id: "solution", label: "Solution" },
    ],
  },
  {
    items: [
      { id: "research", label: "Research" },
      { id: "interviews", label: "Interviews" },
    ],
  },
  {
    items: [
      { id: "impact", label: "Impact" },
      { id: "next", label: "Next" },
    ],
  },
];

const PROVIDERS = [
  {
    name: "Mercer & Lowe Barbers",
    rating: "4.9",
    reviews: 86,
    area: "Haircuts • Soho, New York",
    note: "Cuts after work, your chair is reserved",
    price: "From $58",
    slots: ["Fri 4  5:00 PM", "6:00 PM", "+2"],
    initials: "ML",
  },
  {
    name: "Pike & Bramble Barbershop",
    rating: "4.8",
    reviews: 41,
    area: "Haircuts • East Village, New York",
    note: "Walk-ins welcome, quiet room",
    price: "From $52",
    slots: ["Fri 4  5:15 PM", "6:15 PM", "+2"],
    initials: "PB",
  },
];

export default function CalDiscoverCaseStudyPage() {
  const [liked, setLiked] = useState(false);
  const [views] = useState(26);
  const [query, setQuery] = useState("Haircut in New York tomorrow");
  const [location, setLocation] = useState("New York");
  const [when, setWhen] = useState("Tomorrow, evening");
  const [showMap, setShowMap] = useState(false);
  const [businessTab, setBusinessTab] = useState<"Services" | "Photos">(
    "Services"
  );

  const handleSearchChange = (val: string) => {
    setQuery(val);
    const lower = val.toLowerCase();
    if (lower.includes("new york")) setLocation("New York");
    else if (lower.includes("paris")) setLocation("Paris");

    if (lower.includes("tomorrow")) setWhen("Tomorrow, evening");
    else if (lower.includes("today")) setWhen("Today");
  };

  return (
    <PageMinimizeTransition>
      <div className="relative mx-auto max-w-[1360px] px-6 pt-20 pb-24 sm:px-10">
        {/* Top-right Close Button */}
        <div className="flex justify-end">
          <Link
            href="/work"
            aria-label="Back to work"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f3f3f3] text-[#0d0d0d] transition-colors hover:bg-[#e7e7e7]"
          >
            <X className="h-4 w-4 stroke-[2.2]" />
          </Link>
        </div>

        {/* Centered Header Matching Video Proportions */}
        <header className="mx-auto mt-6 max-w-[780px]">
          <h1 className="font-serif text-[42px] leading-[1.05] italic font-normal tracking-[-0.02em] text-[#0d0d0d] sm:text-[56px]">
            A search bar that cut booking from 9 taps to 4
          </h1>

          <p className="mt-5 max-w-[680px] text-[17px] leading-[1.52] font-normal text-[#4a4a4a]">
            Cal.com Discover is a marketplace for booking local services.
            Booking a massage in another city for a Saturday took 9 taps. I
            rebuilt search around one sentence, and the same errand takes 4.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-black/[0.08] pb-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setLiked((v) => !v)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[12px] font-medium transition-colors ${
                  liked
                    ? "bg-rose-50 text-rose-600 ring-1 ring-rose-200"
                    : "bg-[#f3f3f3] text-[#0d0d0d] hover:bg-[#e8e8e8]"
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${
                    liked ? "fill-rose-600 text-rose-600" : "text-[#525252]"
                  }`}
                />
                Like
              </button>
              <span className="inline-flex items-center gap-1.5 text-[12px] text-[#737373] tabular-nums">
                <Eye className="h-3.5 w-3.5 text-[#8c8c8c]" />
                <strong className="font-semibold text-[#0d0d0d]">
                  {views + (liked ? 1 : 0)}
                </strong>{" "}
                views
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {["Product design", "Search", "Marketplace"].map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-[#f5f5f5] px-2 py-0.5 text-[11px] font-medium text-[#525252]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-8 pt-5 text-[13px]">
            <div>
              <dt className="text-[12px] text-[#8c8c8c]">Industry</dt>
              <dd className="mt-1 font-medium text-[#0d0d0d]">
                Local services marketplace
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[#8c8c8c]">Timeline</dt>
              <dd className="mt-1 font-medium text-[#0d0d0d]">2 weeks</dd>
            </div>
            <div>
              <dt className="text-[12px] text-[#8c8c8c]">Team</dt>
              <dd className="mt-1 font-medium text-[#0d0d0d]">
                Product lead and me
              </dd>
            </div>
          </dl>
        </header>

        {/* Top Preview Frame */}
        <div className="mx-auto mt-10 max-w-[780px]">
          <div className="overflow-hidden rounded-[24px] border border-black/[0.06] bg-[#f5f5f5] p-5 shadow-xs sm:p-8">
            <div className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between text-[12px] text-[#737373]">
                <span className="font-semibold text-[#0d0d0d]">Cal.com</span>
                <span>List your service • Sign in</span>
              </div>
              <h2 className="mt-6 text-center text-[28px] font-medium tracking-tight text-[#0d0d0d] sm:text-[34px]">
                Services in <span className="font-serif italic">{location}</span>
              </h2>
              <div className="mx-auto mt-4 flex max-w-[540px] items-center justify-between gap-2 rounded-full border border-black/[0.08] bg-[#fafafa] px-4 py-2 text-[12px] text-[#525252]">
                <span className="truncate font-medium text-[#0d0d0d]">
                  {query || "Haircut"}
                </span>
                <span className="shrink-0 text-[#8c8c8c]">{location}</span>
                <span className="shrink-0 text-[#8c8c8c]">{when}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Two-Column Body: Connected Left Rail + Case Study Sections */}
        <div className="mt-20 grid grid-cols-1 gap-12 lg:grid-cols-[200px_1fr] lg:gap-16">
          <ConnectedSectionRail groups={RAIL_GROUPS} />

          <div className="max-w-[780px] space-y-24">
            {/* Overview */}
            <section id="overview" className="scroll-mt-28 space-y-6">
              <p className="text-[13px] font-medium text-[#737373]">Overview</p>
              <h2 className="font-sans text-[clamp(1.8rem,3vw,2.4rem)] leading-[1.15] font-medium tracking-[-0.025em] text-[#0d0d0d]">
                How might a person say what they need once, and get the page to
                do the rest?
              </h2>

              <div className="space-y-4 text-[16px] leading-[1.65] text-[#404040]">
                <h3 className="text-[15px] font-semibold text-[#0d0d0d]">
                  Context
                </h3>
                <p>
                  Cal.com makes scheduling links. Discover is its newer side: a
                  public marketplace where you find a hairdresser, a physio or a
                  photographer near you and book a time, with or without an
                  account. It went up fast, and I was asked to bring it up to
                  the standard of the rest of the product.
                </p>
              </div>
            </section>

            {/* Solution + Interactive Search Prototype */}
            <section id="solution" className="scroll-mt-28 space-y-6">
              <p className="text-[13px] font-medium text-[#737373]">Solution</p>
              <h2 className="font-sans text-[clamp(1.8rem,3vw,2.4rem)] leading-[1.15] font-medium tracking-[-0.025em] text-[#0d0d0d]">
                One bar for what, where and when, and a page that rearranges
                itself around the answer
              </h2>
              <p className="text-[15px] leading-[1.6] text-[#525252]">
                Type what you need the way you would say it, and the bar reads
                the place, the day and the time of day out of the sentence and
                fills those filters in.
              </p>

              <div className="rounded-2xl border border-black/[0.08] bg-[#f7f7f7] p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.08] bg-white px-4 py-3 shadow-xs">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <Search className="h-4 w-4 shrink-0 text-[#737373]" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => handleSearchChange(e.target.value)}
                      aria-label="Search query"
                      className="w-full bg-transparent text-[14px] font-medium text-[#0d0d0d] focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-[12px] text-[#525252]">
                    <span className="rounded-full bg-[#f3f3f3] px-3 py-1">
                      {location}
                    </span>
                    <span className="rounded-full bg-[#f3f3f3] px-3 py-1">
                      {when}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSearchChange("Haircut in New York tomorrow")}
                      aria-label="Run search"
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0d0d0d] text-white"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {["All services", "Hair & beauty", "Haircuts"].map(
                      (pill, i) => (
                        <span
                          key={pill}
                          className={`rounded-full px-3 py-1 ${
                            i === 2
                              ? "bg-[#0d0d0d] font-medium text-white"
                              : "bg-white text-[#525252]"
                          }`}
                        >
                          {pill}
                        </span>
                      )
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowMap((m) => !m)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-3 py-1 font-medium text-[#0d0d0d] hover:bg-[#fafafa]"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    {showMap ? "Hide map" : "Show on map"}
                  </button>
                </div>

                <div
                  className={`mt-4 grid gap-4 ${
                    showMap ? "grid-cols-1 md:grid-cols-[1.25fr_1fr]" : "grid-cols-1"
                  }`}
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {PROVIDERS.map((p) => (
                      <div
                        key={p.name}
                        className="rounded-xl border border-black/[0.06] bg-white p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#f3f3f3] text-[12px] font-semibold text-[#0d0d0d]">
                            {p.initials}
                          </span>
                          <span className="text-[12px] font-medium text-[#0d0d0d]">
                            ★ {p.rating} ({p.reviews})
                          </span>
                        </div>
                        <h4 className="mt-3 text-[14px] font-medium text-[#0d0d0d]">
                          {p.name}
                        </h4>
                        <p className="text-[11px] text-[#737373]">{p.area}</p>
                        <p className="mt-2 text-[12px] text-[#404040]">
                          {p.note}
                        </p>
                        <div className="mt-3 flex items-center justify-between border-t border-black/[0.05] pt-2.5 text-[11px]">
                          <span className="font-medium text-[#0d0d0d]">
                            {p.price}
                          </span>
                          <span className="text-[#525252]">{p.slots[0]}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {showMap && (
                    <div className="flex min-h-[200px] flex-col justify-between rounded-xl border border-black/[0.08] bg-[#e6eef8] p-4 text-[12px] text-[#404040]">
                      <div className="flex items-center justify-between font-medium text-[#0d0d0d]">
                        <span>{location} • Map pins</span>
                        <Sparkles className="h-3.5 w-3.5 text-[#00A3FF]" />
                      </div>
                      <div className="my-auto rounded-lg bg-white/90 px-3 py-2 text-center text-[11px] font-medium text-[#0d0d0d] shadow-2xs">
                        From $58 • Soho
                      </div>
                      <span className="text-[11px] text-[#666666]">
                        Pins update live with filters
                      </span>
                    </div>
                  )}
                </div>

                {/* Business Page Tabs Preview */}
                <div className="mt-5 rounded-xl border border-black/[0.06] bg-white p-4">
                  <div className="flex items-center justify-between border-b border-black/[0.06] pb-3">
                    <span className="text-[13px] font-medium text-[#0d0d0d]">
                      Mercer &amp; Lowe Barbers
                    </span>
                    <div className="flex gap-1.5 text-[12px]">
                      {(["Services", "Photos"] as const).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setBusinessTab(tab)}
                          className={`rounded-lg px-3 py-1 font-medium transition-colors ${
                            businessTab === tab
                              ? "bg-[#0d0d0d] text-white"
                              : "bg-[#f3f3f3] text-[#525252]"
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-[13px] text-[#525252]">
                    {businessTab === "Services"
                      ? "Haircut — Cuts after work, your chair is reserved • From $58"
                      : "Gallery view — Studio chairs, lighting, and interior shots."}
                  </p>
                </div>
              </div>
            </section>

            {/* Research */}
            <section id="research" className="scroll-mt-28 space-y-4">
              <p className="text-[13px] font-medium text-[#737373]">Research</p>
              <h2 className="font-sans text-[clamp(1.8rem,3vw,2.4rem)] leading-[1.15] font-medium tracking-[-0.025em] text-[#0d0d0d]">
                People describe a booking errand in one sentence, not separate
                dropdowns
              </h2>
              <p className="text-[15px] leading-[1.6] text-[#525252]">
                Splitting service, city, and day across isolated controls made
                simple cross-city or weekend requests feel fragmented.
              </p>
            </section>

            {/* Interviews */}
            <section id="interviews" className="scroll-mt-28 space-y-4">
              <p className="text-[13px] font-medium text-[#737373]">
                Interviews
              </p>
              <h2 className="font-sans text-[clamp(1.8rem,3vw,2.4rem)] leading-[1.15] font-medium tracking-[-0.025em] text-[#0d0d0d]">
                Checking availability and provider details shouldn&apos;t reset
                the search
              </h2>
              <p className="text-[15px] leading-[1.6] text-[#525252]">
                Keeping the search bar anchored while switching between list,
                map, and provider views preserves context at every step.
              </p>
            </section>

            {/* Impact */}
            <section id="impact" className="scroll-mt-28 space-y-6">
              <p className="text-[13px] font-medium text-[#737373]">Impact</p>
              <h2 className="font-sans text-[clamp(1.8rem,3vw,2.4rem)] leading-[1.15] font-medium tracking-[-0.025em] text-[#0d0d0d]">
                Fewer taps from intent to slot
              </h2>
              <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
                <div>
                  <div className="text-[34px] font-medium tracking-tight text-[#0d0d0d]">
                    9 → 4
                  </div>
                  <p className="mt-1 text-[13px] text-[#737373]">
                    taps for a cross-city Saturday booking
                  </p>
                </div>
                <div>
                  <div className="text-[34px] font-medium tracking-tight text-[#0d0d0d]">
                    1 bar
                  </div>
                  <p className="mt-1 text-[13px] text-[#737373]">
                    parses what, where, and when together
                  </p>
                </div>
                <div>
                  <div className="text-[34px] font-medium tracking-tight text-[#0d0d0d]">
                    2 weeks
                  </div>
                  <p className="mt-1 text-[13px] text-[#737373]">
                    from research and prototype to live flow
                  </p>
                </div>
              </div>
            </section>

            {/* Next Case Study */}
            <section id="next" className="scroll-mt-28 border-t border-black/[0.08] pt-10">
              <p className="text-[12px] font-medium text-[#8c8c8c]">Next</p>
              <Link
                href="/work/schneider"
                className="group mt-3 flex items-center justify-between gap-4 rounded-2xl border border-black/[0.07] bg-[#fafafa] p-6 transition-colors hover:bg-[#f2f2f2]"
              >
                <div>
                  <div className="flex gap-3 text-[12px] text-[#737373]">
                    <span>Product design</span>
                    <span>Data visualisation</span>
                    <span>Energy</span>
                  </div>
                  <h3 className="mt-1.5 text-[22px] font-medium text-[#0d0d0d]">
                    A dashboard redesign that made $172M in 3 weeks
                  </h3>
                  <p className="mt-1 text-[13px] text-[#737373]">
                    Schneider Electric, ADIPEC
                  </p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0d0d0d] text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUp className="h-4 w-4 rotate-45" />
                </span>
              </Link>
            </section>
          </div>
        </div>
      </div>
    </PageMinimizeTransition>
  );
}