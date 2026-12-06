"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Eye, Heart, X } from "lucide-react";
import { PageMinimizeTransition } from "@/components/PageMinimizeTransition";
import {
  ConnectedSectionRail,
  type RailGroup,
} from "@/components/ConnectedSectionRail";

const RAIL_GROUPS: RailGroup[] = [
  {
    items: [
      { id: "overview", label: "Overview" },
      { id: "competitor-analysis", label: "Competitor analysis" },
      { id: "research", label: "Research" },
      { id: "solution", label: "Solution" },
    ],
  },
  {
    items: [
      { id: "iterations", label: "Iterations" },
      { id: "teamwork", label: "Teamwork" },
    ],
  },
  {
    items: [{ id: "under-the-hood", label: "Under the hood" }],
  },
  {
    items: [
      { id: "impact", label: "Impact" },
      { id: "reflection", label: "Reflection" },
    ],
  },
];

const COMPETITOR_CARDS = [
  {
    name: "Figma Make",
    desc: "Prototypes inside Figma, but rebuilds the library instead of using it.",
    img: "/design_2.png",
  },
  {
    name: "v0",
    desc: "Fast drafts in real React, but every idea is its own chat.",
    img: "/design_2.png",
  },
  {
    name: "Lovable",
    desc: "A whole app from a few sentences, and only one version of it.",
    img: "/design_2.png",
  },
  {
    name: "Cursor",
    desc: "Changes the real codebase, but the transitions live in chat history.",
    img: "/design_2.png",
  },
  {
    name: "Paper",
    desc: "A canvas agents can read and write, kept apart from the product's repo.",
    img: "/design_2.png",
  },
  {
    name: "Subframe",
    desc: "Hands over clean React, built on its own components instead of the product's.",
    img: "/design_2.png",
  },
];

const MATRIX_ROWS = [
  {
    tool: "Cheval Studio",
    sub: "All six, in the product's own repo.",
    cells: ["full", "full", "full", "full", "full", "full"],
  },
  {
    tool: "DialKit",
    sub: "Interactive panels for a component's values.",
    cells: ["full", "none", "none", "none", "partial", "partial"],
  },
  {
    tool: "Agentation",
    sub: "Click an element, write a note, hand it to the agent.",
    cells: ["none", "full", "none", "none", "partial", "partial"],
  },
  {
    tool: "Storybook",
    sub: "Components in isolation, with controls and docs.",
    cells: ["partial", "none", "partial", "none", "full", "full"],
  },
  {
    tool: "Figma Make",
    sub: "Prompt to prototype, inside Figma.",
    cells: ["partial", "partial", "partial", "partial", "none", "partial"],
  },
  {
    tool: "v0",
    sub: "Prompt to React, one chat per idea.",
    cells: ["partial", "partial", "none", "none", "none", "none"],
  },
  {
    tool: "Cursor",
    sub: "Changes the real codebase.",
    cells: ["partial", "partial", "none", "partial", "full", "full"],
  },
];

const TOOLS_GRID = [
  { name: "Brand Shader", desc: "A marbled field set as a dither pattern." },
  { name: "Mosaic", desc: "The dither wallpaper broken in two." },
  { name: "Thread fixtures", desc: "Fake inboxes at any size, for a realistic view." },
  { name: "Summit Grid", desc: "A mask turned into vertical bars." },
  { name: "Typography Sphere", desc: "A message wrapped round a sphere." },
  { name: "Typography Spiral", desc: "Text set along an Archimedean spiral." },
];

const REFLECTION_CARDS = [
  {
    label: "Canvas",
    title: "The canvas shows screens, it doesn't prototype yet",
    body: "Linking frames into a flow, with real states and data between them, is the next thing to build.",
    img: "/design_13.png",
  },
  {
    label: "Versions",
    title: "Versions and files could be clearer",
    body: "Every iteration is kept, but past a few dozen it takes too long to tell a version from a file and find the one you want.",
    img: "/design_14.png",
  },
  {
    label: "Teamwork",
    title: "I have yet to test it with a team",
    body: "It's built for more than one person, with folders, credit and history, but so far the only person in it is me. A real team is the next test.",
    img: "/design_15.png",
  },
  {
    label: "Setup",
    title: "Some setup still takes a README",
    body: "A tool for designers shouldn't need one, so that's the next thing to take out.",
    img: "/design_16.png",
  },
  {
    label: "Feedback",
    title: "Of course the best feedback comes from real designers, and it was valuable showing it to every one of my friends",
    body: "Sharing it was a link, so anyone could open it and point at what they meant.",
    img: "/design_17.png",
  },
];

function MatrixMark({ state }: { state: string }) {
  if (state === "full") {
    return (
      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#0d0d0d] text-[10px] text-white">
        ✓
      </span>
    );
  }
  if (state === "partial") {
    return (
      <span className="inline-block h-4 w-4 rounded-full border-[1.5px] border-[#0d0d0d] bg-[linear-gradient(90deg,#0d0d0d_50%,transparent_50%)]" />
    );
  }
  return (
    <span className="inline-block h-4 w-4 rounded-full border-[1.5px] border-neutral-300" />
  );
}

export default function DesignStudioCaseStudyPage() {
  const [liked, setLiked] = useState(false);
  const [views] = useState(2857);

  return (
    <PageMinimizeTransition>
      <div className="relative mx-auto max-w-[1360px] px-6 pt-20 pb-24 sm:px-10">
        <div className="flex justify-end">
          <Link
            href="/work"
            aria-label="Back to work"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f3f3f3] text-[#0d0d0d] transition-colors hover:bg-[#e7e7e7]"
          >
            <X className="h-4 w-4 stroke-[2.2]" />
          </Link>
        </div>

        <header className="mx-auto mt-6 max-w-[780px]">
          <h1 className="font-serif text-[42px] leading-[1.05] italic font-normal tracking-[-0.02em] text-[#0d0d0d] sm:text-[56px]">
            Product prototyping made 90% faster and more traceable for teamwork
          </h1>

          <p className="mt-5 max-w-[680px] text-[17px] leading-[1.52] font-normal text-[#4a4a4a]">
            Cheval Studio is where I prototype in the product&apos;s own code.
            An iteration takes about 23 minutes instead of half a day, and every
            version keeps who changed it and why.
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
                  {(views + (liked ? 1 : 0)).toLocaleString("en-GB")}
                </strong>{" "}
                views
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {["Design tool", "Design engineering", "AI"].map((tag) => (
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
              <dd className="mt-1 font-medium text-[#0d0d0d]">Design tooling</dd>
            </div>
            <div>
              <dt className="text-[12px] text-[#8c8c8c]">Status</dt>
              <dd className="mt-1 font-medium text-[#0d0d0d]">In daily use</dd>
            </div>
            <div>
              <dt className="text-[12px] text-[#8c8c8c]">Team</dt>
              <dd className="mt-1 font-medium text-[#0d0d0d]">Just me</dd>
            </div>
          </dl>
        </header>

        <div className="rounded-t-[20px] bg-white pt-3 pr-0 pb-0 pl-3 sm:pt-4 sm:pl-4">
              <img
                src="/design_1.png"
                alt="Cheval Design Studio canvas and Inbox v12 variants"
                className="block h-auto w-full rounded-tl-[16px] object-cover object-left-top"
              />
        </div>

        <div className="mt-20 grid grid-cols-1 gap-12 lg:grid-cols-[200px_1fr] lg:gap-16">
          <ConnectedSectionRail groups={RAIL_GROUPS} />

          <div className="max-w-[920px] space-y-24">
            <section id="overview" className="scroll-mt-28 space-y-6">
              <p className="text-[13px] font-medium text-[#737373]">Overview</p>
              <h2 className="font-sans text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[1.15] font-medium tracking-[-0.025em] text-[#0d0d0d]">
                How might we keep every iteration, and the reason behind it,
                without slowing down?
              </h2>

              <div className="space-y-4 pt-2 text-[16px] leading-[1.65] text-[#404040]">
                <h3 className="text-[15px] font-semibold text-[#0d0d0d]">
                  Context
                </h3>
                <p>
                  This year I moved my whole process from Figma into code. An AI
                  agent in Cursor writes most of it, and Cheval, the design
                  system I build my products on, is the source of truth. In late
                  September I started a folder of prototypes next to Cheval, to
                  see the work, compare it and hand it off in one place. It
                  grew into Cheval Studio, the tool I design every page in, this
                  portfolio included.
                </p>

                <h3 className="pt-2 text-[15px] font-semibold text-[#0d0d0d]">
                  Problem
                </h3>
                <p>
                  Moving into code fixed the handoff and lost the trail. Every AI
                  tool I tried, Cursor, v0, Lovable and Figma Make, edits a
                  design inside a chat, one change on top of the last. What I
                  tried, and why I dropped it, lives in that chat&apos;s context,
                  and the next chat starts without it. So my iterations, and the
                  reasons behind them, got lost.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 pt-6 md:grid-cols-3">
                <div className="rounded-2xl border border-black/[0.07] bg-white p-5">
                  <div className="mb-4 rounded-xl bg-[#f7f7f7] p-3 text-[12px] text-[#525252]">
                    Make me an inbox
                    <span className="mt-2 inline-block rounded-md bg-violet-600 px-2.5 py-1 text-[11px] font-medium text-white">
                      Send
                    </span>
                  </div>
                  <h4 className="text-[15px] font-medium text-[#0d0d0d]">
                    A single AI tool
                  </h4>
                  <p className="mt-1.5 text-[13px] leading-[1.55] text-[#737373]">
                    Fast, but it doesn&apos;t know the product, so the screen
                    gets redrawn before anyone can build it.
                  </p>
                </div>

                <div className="relative rounded-2xl border-2 border-[#0d0d0d] bg-white p-5 shadow-sm">
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#0d0d0d] px-3 py-0.5 text-[11px] font-medium text-white">
                    The sweet spot
                  </span>
                  <div className="mb-4 grid grid-cols-3 gap-2 rounded-xl bg-[#f7f7f7] p-3 text-[10px] text-[#737373]">
                    <div className="rounded bg-white p-1.5 shadow-2xs">A</div>
                    <div className="rounded bg-white p-1.5 shadow-2xs">A v2</div>
                    <div className="rounded bg-white p-1.5 shadow-2xs">A v3</div>
                  </div>
                  <h4 className="text-[15px] font-medium text-[#0d0d0d]">
                    Cheval Studio
                  </h4>
                  <p className="mt-1.5 text-[13px] leading-[1.55] text-[#737373]">
                    Fast, and every screen is the product&apos;s own, so a pick
                    hands off as a diff.
                  </p>
                </div>

                <div className="rounded-2xl border border-black/[0.07] bg-white p-5">
                  <div className="mb-4 space-y-1.5 rounded-xl bg-[#f7f7f7] p-3 text-[11px] text-[#525252]">
                    <div className="flex justify-between">
                      <span>✓ Build</span>
                      <span className="text-[#8c8c8c]">6 min</span>
                    </div>
                    <div className="flex justify-between">
                      <span>✓ Review</span>
                      <span className="text-[#8c8c8c]">1 day</span>
                    </div>
                    <div className="flex justify-between">
                      <span>✓ Tests</span>
                      <span className="text-[#8c8c8c]">412</span>
                    </div>
                  </div>
                  <h4 className="text-[15px] font-medium text-[#0d0d0d]">
                    The product codebase
                  </h4>
                  <p className="mt-1.5 text-[13px] leading-[1.55] text-[#737373]">
                    Real, but every idea pays for the build, the review and the
                    test suite.
                  </p>
                </div>
              </div>
            </section>

            <section id="competitor-analysis" className="scroll-mt-28 space-y-6">
              <p className="text-[13px] font-medium text-[#737373]">
                Competitor analysis
              </p>
              <h2 className="font-sans text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[1.15] font-medium tracking-[-0.025em] text-[#0d0d0d]">
                Six tools, and each one stops at the same wall
              </h2>
              <p className="text-[15px] leading-[1.6] text-[#525252]">
                I gave the tools people kept recommending the same brief: three
                directions for one landing section, in the product&apos;s own
                design system. None kept the directions side by side in the real
                code.
              </p>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
                {COMPETITOR_CARDS.map((card) => (
                  <div
                    key={card.name}
                    className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-[#f5f7fa]">
                      <img
                        src={card.img}
                        alt={card.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="text-[14px] font-medium text-[#0d0d0d]">
                        {card.name}
                      </h3>
                      <p className="mt-1 text-[12px] leading-[1.5] text-[#737373]">
                        {card.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="overflow-x-auto pt-6">
                <table className="w-full min-w-[680px] border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-black/[0.08] text-[12px] text-[#737373]">
                      <th className="py-3 pr-4 font-normal">Tool</th>
                      <th className="px-2 py-3 text-center font-normal">
                        Tune values live
                      </th>
                      <th className="px-2 py-3 text-center font-normal">
                        Notes for the agent
                      </th>
                      <th className="px-2 py-3 text-center font-normal">
                        Variants side by side
                      </th>
                      <th className="px-2 py-3 text-center font-normal">
                        Every version kept
                      </th>
                      <th className="px-2 py-3 text-center font-normal">
                        The product&apos;s own system
                      </th>
                      <th className="px-2 py-3 text-center font-normal">
                        Works for a team
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {MATRIX_ROWS.map((row) => (
                      <tr
                        key={row.tool}
                        className="border-b border-black/[0.06]"
                      >
                        <td className="py-3.5 pr-4">
                          <div className="font-medium text-[#0d0d0d]">
                            {row.tool}
                          </div>
                          <div className="text-[11px] text-[#8c8c8c]">
                            {row.sub}
                          </div>
                        </td>
                        {row.cells.map((cell, idx) => (
                          <td key={idx} className="px-2 py-3.5 text-center">
                            <div className="flex justify-center">
                              <MatrixMark state={cell} />
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section id="research" className="scroll-mt-28 space-y-6">
              <p className="text-[13px] font-medium text-[#737373]">Research</p>
              <h2 className="font-sans text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[1.15] font-medium tracking-[-0.025em] text-[#0d0d0d]">
                Prototyping was fine. Keeping track was the problem.
              </h2>
              <p className="text-[15px] leading-[1.6] text-[#525252]">
                I talked to eight designers from my circle, about half an hour
                each, and read eight Reddit threads and the public reviews of
                the tools above. Every note went on one FigJam board and got
                sorted until the piles stopped moving.
              </p>

              <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-[#f8f9fb] p-4">
                <img
                  src="/design_3.png"
                  alt="Cheval Studio research card sort and interview guide"
                  className="w-full rounded-xl object-cover"
                />
              </div>

              <p className="text-[15px] leading-[1.6] text-[#404040]">
                Two piles were about the code: it never matches, and the AI tools
                don&apos;t use the system. The other three were about keeping
                track: comparing directions, remembering why, and showing someone
                else. Nobody I spoke to had a tool for that second half.
              </p>
            </section>

            <section id="solution" className="scroll-mt-28 space-y-8">
              <p className="text-[13px] font-medium text-[#737373]">Solution</p>
              <h2 className="font-sans text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[1.15] font-medium tracking-[-0.025em] text-[#0d0d0d]">
                A studio that runs the product&apos;s design system, so a
                prototype hands off as a diff
              </h2>

              <div className="space-y-2 text-[15px] leading-[1.6] text-[#404040]">
                <h3 className="font-semibold text-[#0d0d0d]">
                  Every iteration is kept
                </h3>
                <p>
                  Feedback on a variant becomes its next version, set beside the
                  one before it. The live page is the latest version, and the
                  older ones still render.
                </p>
              </div>

              <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-[#eef7ff] p-4">
                <img
                  src="/design_4.png"
                  alt="Every iteration kept side by side in Cheval Studio"
                  className="w-full rounded-xl object-cover"
                />
              </div>

              <div className="space-y-2 pt-4 text-[15px] leading-[1.6] text-[#404040]">
                <h3 className="font-semibold text-[#0d0d0d]">
                  The design system is inside
                </h3>
                <p>
                  The studio reads Cheval, the design system, from the same CSS
                  variables the product does. A screen can&apos;t drift from the
                  system, because there&apos;s nowhere else for it to get a
                  colour.
                </p>
              </div>

              <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-[#eef7ff] p-4">
                <img
                  src="/design_5.png"
                  alt="Design system tokens, icons, and motion inside Cheval Studio"
                  className="w-full rounded-xl object-cover"
                />
              </div>

              <div className="space-y-2 pt-4 text-[15px] leading-[1.6] text-[#404040]">
                <h3 className="font-semibold text-[#0d0d0d]">
                  Point, tune and hand off
                </h3>
                <p>
                  Measure reads the sizes, spacing and type off the page. Dials
                  change values while it runs, and Tune picks the element I mean.
                  Open in T3 Code hands the view to the agent.
                </p>
              </div>

              <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-[#eef7ff] p-4">
                <img
                  src="/design_6.png"
                  alt="Measure inspector and Open in T3 Code"
                  className="w-full rounded-xl object-cover"
                />
              </div>
            </section>

            <section id="iterations" className="scroll-mt-28 space-y-6">
              <p className="text-[13px] font-medium text-[#737373]">
                Iterations
              </p>
              <h2 className="font-sans text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[1.15] font-medium tracking-[-0.025em] text-[#0d0d0d]">
                Some things that I removed
              </h2>
              <p className="text-[15px] leading-[1.6] text-[#525252]">
                Most of what I added stayed. Three things didn&apos;t. Each one
                worked, and each one cost the studio something it needed more.
              </p>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {[
                  {
                    title: "Interface sound",
                    desc: "Every card and click played a sound, with a speaker in the sidebar to turn it off. Two days later I took it out. A tool I sit in all day should be quiet.",
                  },
                  {
                    title: "Agentation for notes",
                    desc: "Edit started as Agentation, which waits for a second click on its own toolbar. The studio's own picker started on the first one, and I've since taken its place.",
                  },
                  {
                    title: "A second table of contents",
                    desc: "The guide pages came with a reading rail that repeated the sidebar's links. It's gone from the studio and kept for case studies like this one.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-black/[0.07] bg-[#fafafa] p-5"
                  >
                    <span className="inline-block rounded-full bg-neutral-200/80 px-2.5 py-0.5 text-[11px] font-medium text-neutral-700">
                      Taken out
                    </span>
                    <h3 className="mt-3 text-[15px] font-medium text-[#0d0d0d]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-[1.55] text-[#737373]">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-[#f8f9fb] p-4">
                <img
                  src="/design_7.png"
                  alt="Removed features visual breakdown"
                  className="w-full rounded-xl object-cover"
                />
              </div>
            </section>

            <section id="teamwork" className="scroll-mt-28 space-y-8">
              <p className="text-[13px] font-medium text-[#737373]">Teamwork</p>
              <h2 className="font-sans text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[1.15] font-medium tracking-[-0.025em] text-[#0d0d0d]">
                Everyone works in their own folder, and the history knows whose
                change it was
              </h2>
              <p className="text-[15px] leading-[1.6] text-[#525252]">
                Each person has a folder in the repo, and every prototype and
                tool in it is theirs. The studio reads who made what from the
                folder a commit touched, so a teammate&apos;s work is credited
                without anyone filling in a form.
              </p>

              <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-[#eef7ff] p-4">
                <img
                  src="/design_8.png"
                  alt="Contributors and recent changes in Cheval Studio"
                  className="w-full rounded-xl object-cover"
                />
              </div>

              <div className="space-y-2 pt-2 text-[15px] leading-[1.6] text-[#404040]">
                <h3 className="font-semibold text-[#0d0d0d]">
                  A screen keeps its own history
                </h3>
                <p>
                  Beside every screen on the board sits its history: who made
                  each version, the words they asked for it in, and the screens
                  it came from.
                </p>
              </div>

              <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-[#eef7ff] p-4">
                <img
                  src="/design_9.png"
                  alt="Screen history and trail panel"
                  className="w-full rounded-xl object-cover"
                />
              </div>

              <div className="space-y-2 pt-2 text-[15px] leading-[1.6] text-[#404040]">
                <h3 className="font-semibold text-[#0d0d0d]">
                  Tools are shared too
                </h3>
                <p>
                  Tools are what the team makes things with: shaders, grids,
                  fixtures for the inbox. They live in the same folders and
                  filter by who made them.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                {TOOLS_GRID.map((tool) => (
                  <div
                    key={tool.name}
                    className="rounded-2xl border border-black/[0.07] bg-white p-4"
                  >
                    <h4 className="text-[14px] font-medium text-[#0d0d0d]">
                      {tool.name}
                    </h4>
                    <p className="mt-1 text-[12px] leading-[1.5] text-[#737373]">
                      {tool.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-[#eef7ff] p-4">
                <img
                  src="/design_10.png"
                  alt="Tools grid inside Cheval Studio"
                  className="w-full rounded-xl object-cover"
                />
              </div>
            </section>

            <section id="under-the-hood" className="scroll-mt-28 space-y-6">
              <p className="text-[13px] font-medium text-[#737373]">
                Under the hood
              </p>
              <h2 className="font-sans text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[1.15] font-medium tracking-[-0.025em] text-[#0d0d0d]">
                Every version is a file, and every pick is a pull request
              </h2>
              <p className="text-[15px] leading-[1.6] text-[#525252]">
                A view is a TSX file in the repo. Its variants and versions are
                files beside it, and the canvas is a JSON file that lays them
                out. Styles are Emotion components that read Cheval&apos;s CSS
                variables, so a component never holds a hex.
              </p>

              <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-[#eef7ff] p-4">
                <img
                  src="/design_11.png"
                  alt="Inbox v3 TSX and pull request diff"
                  className="w-full rounded-xl object-cover"
                />
              </div>

              <div className="space-y-2 pt-2 text-[15px] leading-[1.6] text-[#404040]">
                <h3 className="font-semibold text-[#0d0d0d]">
                  The reason travels with the version
                </h3>
                <p>
                  Every version is a frame in the canvas file. Its parent names
                  the version before it, so the tree of versions is data, not a
                  naming habit. Its reason says which problem it answers and
                  what changed, and the request is kept word for word. Both ship
                  in the pull request, so the next person, or the next agent,
                  reads why before touching anything.
                </p>
              </div>

              <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-[#eef7ff] p-4">
                <img
                  src="/design_12.png"
                  alt="canvases/main.json version tree metadata"
                  className="w-full rounded-xl object-cover"
                />
              </div>
            </section>

            <section id="impact" className="scroll-mt-28 space-y-6">
              <p className="text-[13px] font-medium text-[#737373]">Impact</p>
              <h2 className="font-sans text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[1.15] font-medium tracking-[-0.025em] text-[#0d0d0d]">
                The history keeps the score
              </h2>
              <p className="text-[15px] leading-[1.6] text-[#525252]">
                Every version in the studio is a merged pull request, so git has
                the dates. In the week this portfolio came together, the Landing
                went through 44 versions.
              </p>

              <div className="grid grid-cols-2 gap-8 pt-2 sm:grid-cols-4">
                <div>
                  <div className="text-[36px] font-medium tracking-tight text-[#0d0d0d]">
                    90%
                  </div>
                  <p className="mt-1 text-[13px] leading-[1.45] text-[#737373]">
                    less time per iteration than drawing it in Figma and building
                    it again
                  </p>
                </div>
                <div>
                  <div className="text-[36px] font-medium tracking-tight text-[#0d0d0d]">
                    23 min
                  </div>
                  <p className="mt-1 text-[13px] leading-[1.45] text-[#737373]">
                    between two Landing versions, at the median
                  </p>
                </div>
                <div>
                  <div className="text-[36px] font-medium tracking-tight text-[#0d0d0d]">
                    82
                  </div>
                  <p className="mt-1 text-[13px] leading-[1.45] text-[#737373]">
                    versions merged in six working days
                  </p>
                </div>
                <div>
                  <div className="text-[36px] font-medium tracking-tight text-[#0d0d0d]">
                    0
                  </div>
                  <p className="mt-1 text-[13px] leading-[1.45] text-[#737373]">
                    screens redrawn to hand off
                  </p>
                </div>
              </div>
            </section>

            <section id="reflection" className="scroll-mt-28 space-y-6">
              <p className="text-[13px] font-medium text-[#737373]">
                Reflection
              </p>
              <h2 className="font-sans text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[1.15] font-medium tracking-[-0.025em] text-[#0d0d0d]">
                There&apos;s still a lot of work to do, but it has huge
                potential
              </h2>

              <div className="space-y-6">
                {REFLECTION_CARDS.map((card) => (
                  <div
                    key={card.label}
                    className="grid grid-cols-1 items-center gap-6 rounded-2xl border border-black/[0.07] bg-white p-5 sm:grid-cols-[200px_1fr]"
                  >
                    <img
                      src={card.img}
                      alt={card.label}
                      className="aspect-square w-full rounded-xl object-cover bg-[#f5f7fa]"
                    />
                    <div>
                      <span className="text-[12px] font-medium text-[#8c8c8c]">
                        {card.label}
                      </span>
                      <h3 className="mt-1 text-[16px] font-medium text-[#0d0d0d]">
                        {card.title}
                      </h3>
                      <p className="mt-2 text-[14px] leading-[1.55] text-[#525252]">
                        {card.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <div className="border-t border-black/[0.08] pt-10">
              <p className="text-[12px] font-medium text-[#8c8c8c]">
                Next case study
              </p>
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
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PageMinimizeTransition>
  );
}