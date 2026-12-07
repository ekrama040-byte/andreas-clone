"use client";

import { useEffect, useRef, useState } from "react";
import { Mail, Check } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SkyCanvas } from "@/components/SkyCanvas";
import { FooterSection } from "@/components/FooterSection";
import { useSkyTheme } from "@/components/SkyThemeContext";
import { AboutShowcaseGrid } from "@/components/AboutShowcaseGrid";

type TabId = "testimonials" | "experience" | "tools";

const TESTIMONIALS = [
  {
    name: "Tim Van Der Bosch",
    role: "Founder of New Designers",
    initials: "TB",
    quote:
      "Andreas has the ability to translate abstract ideas into clear designs. Whether it's branding, pitch decks or products.",
  },
  {
    name: "Robin Schilknwijs",
    role: "Art Director at EPAM Systems",
    initials: "RS",
    quote:
      "Andreas on every project impressed me with his ability to provide high attention to detail, without compromising on speed.",
  },
  {
    name: "Mitchell Jacobs",
    role: "Founder of Studio Tsari",
    initials: "MJ",
    quote:
      "Andreas is a very analytical designer. He takes the challenge and process very seriously, and that shows in his work.",
  },
  {
    name: "Eunji Jeong",
    role: "Founder of Designed Minds",
    initials: "EJ",
    quote:
      "Rare mix of sharp product taste and real engineering craft. Ideas turn into working software in hours instead of weeks.",
  },
];

const EXPERIENCE = [
  {
    company: "Cal.com",
    role: "Senior Product Design Engineer",
    period: "Now",
    note: "Building the next generation of time infrastructure",
    badge: "Cal",
    badgeBg: "#111111",
    badgeColor: "#FFFFFF",
    href: "https://cal.com",
  },
  {
    company: "Pomegranate",
    role: "System Design Engineer",
    period: "2025–2026",
    note: "A multi-brand design system",
    badge: "≡",
    badgeBg: "#EF1E48",
    badgeColor: "#FFFFFF",
    href: "#experience",
  },
  {
    company: "SpaceXSI",
    role: "Build Ambassador",
    period: "Now",
    note: "Grok Bot meetups and Cursor workshops",
    badge: "X",
    badgeBg: "#0A0A0A",
    badgeColor: "#FFFFFF",
    href: "https://www.spacex.com",
  },
  {
    company: "Independent",
    role: "Product Designer",
    period: "2023–2026",
    note: "Helping startups grow",
    badge: "In",
    badgeBg: "#00AAFF",
    badgeColor: "#FFFFFF",
    href: "#experience",
  },
];

const TOOLS = [
  {
    name: "Cursor",
    note: "Where most of the building happens",
    mark: "⌘",
    bg: "#111111",
    color: "#FFFFFF",
    href: "https://cursor.com",
  },
  {
    name: "Claude Code",
    note: "Taste stays mine, the typing doesn't",
    mark: "✳",
    bg: "#D97757",
    color: "#FFFFFF",
    href: "https://anthropic.com",
  },
  {
    name: "Figma",
    note: "Only when a static canvas earns it",
    mark: "F",
    bg: "#1E1E1E",
    color: "#FFFFFF",
    href: "https://figma.com",
  },
  {
    name: "Grok Bot",
    note: "Teammates that keep going after I log off",
    mark: "G",
    bg: "#171717",
    color: "#FFFFFF",
    href: "https://x.ai",
  },
  {
    name: "Dia",
    note: "The browser I read and research in",
    mark: "D",
    bg: "#F3F4F6",
    color: "#111111",
    href: "https://www.diabrowser.com",
  },
];

const PRACTICE_QA = [
  {
    q: "What makes you different as a design engineer?",
    a: "I start from the product's actual codebase and tokens, not static mocks—so every spacing decision, motion curve, and edge case ships directly as a production PR.",
  },
  {
    q: "What's your background?",
    a: "Born in Poland, spent years in The Netherlands, and now building time infrastructure at Cal.com while working with founders across Europe and the US.",
  },
  {
    q: "What are you working on now?",
    a: "Shipping search and booking flows at Cal.com and building Cheval Studio—my own code-first prototyping environment and design system.",
  },
];

function VerticalMarquee({
  speedPx = 18,
  hoverSpeedPx = 4,
  children,
}: {
  speedPx?: number;
  hoverSpeedPx?: number;
  children: React.ReactNode;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const hoveredRef = useRef(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    let lastTime = performance.now();
    let offset = 0;
    let currentSpeed = speedPx;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const targetSpeed = hoveredRef.current ? hoverSpeedPx : speedPx;
      // Smoothly ease speed down on hover and back up on leave
      currentSpeed += (targetSpeed - currentSpeed) * (1 - Math.exp(-dt * 8));

      const halfHeight = track.scrollHeight / 2;
      if (halfHeight > 0) {
        offset = (offset + currentSpeed * dt) % halfHeight;
        track.style.transform = `translate3d(0, -${offset}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [speedPx, hoverSpeedPx]);

  return (
    <div
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
      className="relative mt-3 h-[228px] overflow-hidden"
    >
      {/* Top & bottom soft white fades */}
      <div className="pointer-events-none absolute top-0 right-0 left-0 z-10 h-7 bg-gradient-to-b from-white to-transparent" />
      <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-10 h-9 bg-gradient-to-t from-white to-transparent" />

      {/* Seamless 2x duplicated track */}
      <div ref={trackRef} className="flex flex-col will-change-transform">
        <div className="flex flex-col">{children}</div>
        <div className="flex flex-col" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function AboutPage() {
  const { palette } = useSkyTheme();
  const [activeTab, setActiveTab] = useState<TabId>("testimonials");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<number | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("andreaskruszakin@gmail.com");
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="min-h-screen w-full bg-white text-[#0d0d0d]">
      <Navbar visible={true} />

      <main className="mx-auto max-w-[1264px] px-6 pt-32 pb-20 sm:px-10 sm:pt-36">
        {/* Top Two-Column About Band */}
        <section className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[1.12fr_0.88fr] lg:gap-16">
          {/* LEFT COLUMN: Bio + Lists + Social Row */}
          <div className="max-w-[540px]">
            <h1 className="font-serif text-[clamp(2.2rem,3.6vw,3rem)] leading-[1.08] italic font-normal tracking-[-0.025em] text-[#0d0d0d]">
              A builder with a feeling.
            </h1>

            <p className="mt-6 text-[16px] leading-[1.6] text-[#404040]">
              I&apos;m Andreas, a senior product design engineer currently
              building next generation time infrastructure at{" "}
              <span className="inline-flex items-center gap-1 align-baseline font-medium text-[#0d0d0d]">
                <span className="inline-flex h-[18px] w-[18px] items-center justify-center rounded-[4px] bg-[#111111] text-[9px] font-bold text-white">
                  Cal
                </span>
                Cal.com
              </span>
              . Lately I&apos;ve been having the most fun building my own
              prototyping studio and small interaction experiments that leave
              the joy in :)
            </p>

            <div className="mt-6 text-[16px] leading-[1.6] text-[#404040]">
              <p>Outside the work, I&apos;m:</p>
              <ul className="mt-2.5 space-y-1.5 pl-4 text-[#525252]">
                <li className="list-disc">hosting design nights</li>
                <li className="list-disc">running</li>
                <li className="list-disc">laughing at my own jokes</li>
              </ul>
            </div>

            <p className="mt-6 text-[15.5px] leading-[1.6] text-[#525252]">
              To befriend me, reach out on X, LinkedIn or by email. I&apos;m in
              Seoul <span aria-label="South Korea">🇰🇷</span> right now.
            </p>

            {/* Social + Copy Email Icon Row */}
            <div className="mt-6 flex items-center gap-2">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f4f4f4] text-[14px] font-semibold text-[#525252] transition-colors hover:bg-[#eaeaea] hover:text-[#0d0d0d]"
              >
                𝕏
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email"
                className="group relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#f4f4f4] text-[#525252] transition-colors hover:bg-[#eaeaea] hover:text-[#0d0d0d]"
              >
                <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#0d0d0d] px-2.5 py-1 text-[11.5px] font-medium text-white opacity-0 shadow-md transition-all duration-150 group-hover:translate-y-0 group-hover:opacity-100">
                  {copiedEmail ? "Copied!" : "Copy email"}
                </span>
                {copiedEmail ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Mail className="h-4 w-4" />
                )}
              </button>

              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f4f4f4] text-[#525252] transition-colors hover:bg-[#eaeaea] hover:text-[#0d0d0d]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect width="4" height="12" x="2" y="9" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>

              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f4f4f4] text-[#525252] transition-colors hover:bg-[#eaeaea] hover:text-[#0d0d0d]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                  <path d="M9 18c-4.51 2-5-2-7-2" />
                </svg>
              </a>

              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f4f4f4] text-[#525252] transition-colors hover:bg-[#eaeaea] hover:text-[#0d0d0d]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
            </div>
          </div>

          {/* RIGHT COLUMN: Testimonials / Experience / Tools + Ask About My Practice */}
          <div className="flex flex-col gap-6">
            {/* 1. Tabbed Auto-Scrolling Panel (slows down on hover + light rectangular row highlight) */}
            <div>
              <div
                role="tablist"
                aria-label="About details"
                className="inline-flex items-center gap-1 rounded-xl bg-transparent"
              >
                {(
                  [
                    { id: "testimonials", label: "Testimonials" },
                    { id: "experience", label: "Experience" },
                    { id: "tools", label: "Tools" },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                        active
                          ? "bg-[#f2f2f2] text-[#0d0d0d]"
                          : "text-[#737373] hover:text-[#0d0d0d]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {activeTab === "testimonials" && (
                <VerticalMarquee key="testimonials" speedPx={16} hoverSpeedPx={3.5}>
                  <ul className="flex flex-col gap-2 pb-2">
                    {TESTIMONIALS.map((t) => (
                      <li
                        key={t.name}
                        className="flex items-start gap-3.5 rounded-2xl bg-black/[0.015] px-3 py-2.5 text-[13.5px] leading-[1.5] transition-colors duration-200 hover:bg-black/[0.045]"
                      >
                        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f1f1f1] text-[12px] font-semibold text-[#404040]">
                          {t.initials}
                        </span>
                        <div>
                          <p className="text-[#0d0d0d]">
                            <span className="font-medium">{t.name}</span>{" "}
                            <span className="text-[#8c8c8c]">/ {t.role}</span>
                          </p>
                          <p className="mt-1 text-[#525252]">
                            &ldquo;{t.quote}&rdquo;
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </VerticalMarquee>
              )}

              {activeTab === "experience" && (
                <VerticalMarquee key="experience" speedPx={18} hoverSpeedPx={4}>
                  <ul className="flex flex-col gap-2 pb-2">
                    {EXPERIENCE.map((item) => (
                      <li key={item.company}>
                        <a
                          href={item.href}
                          target={item.href.startsWith("http") ? "_blank" : undefined}
                          rel={item.href.startsWith("http") ? "noreferrer" : undefined}
                          className="flex items-center gap-3.5 rounded-2xl bg-black/[0.015] px-3 py-2.5 text-[13.5px] transition-colors duration-200 hover:bg-black/[0.045]"
                        >
                          <span
                            style={{
                              backgroundColor: item.badgeBg,
                              color: item.badgeColor,
                            }}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[13px] font-bold shadow-xs"
                          >
                            {item.badge}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <p className="truncate text-[#0d0d0d]">
                                <span className="font-medium">
                                  {item.company}
                                </span>{" "}
                                <span className="text-[#8c8c8c]">
                                  / {item.role}
                                </span>
                              </p>
                              <span className="shrink-0 text-[12px] text-[#8c8c8c] tabular-nums">
                                {item.period}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-[#737373]">
                              {item.note}
                            </p>
                          </div>
                        </a>
                      </li>
                    ))}
                  </ul>
                </VerticalMarquee>
              )}

              {activeTab === "tools" && (
                <VerticalMarquee key="tools" speedPx={18} hoverSpeedPx={4}>
                  <ul className="flex flex-col gap-2 pb-2">
                    {TOOLS.map((tool) => (
                      <li key={tool.name}>
                        <a
                          href={tool.href}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-3.5 rounded-2xl bg-black/[0.015] px-3 py-2.5 text-[13.5px] transition-colors duration-200 hover:bg-black/[0.045]"
                        >
                          <span
                            style={{
                              backgroundColor: tool.bg,
                              color: tool.color,
                            }}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[14px] font-semibold shadow-xs"
                          >
                            {tool.mark}
                          </span>
                          <div className="min-w-0">
                            <p className="font-medium text-[#0d0d0d]">
                              {tool.name}
                            </p>
                            <p className="text-[#737373]">{tool.note}</p>
                          </div>
                        </a>
                      </li>
                    ))}
                  </ul>
                </VerticalMarquee>
              )}
            </div>

            {/* 2. "Ask about my practice" Interactive Card */}
            <div className="rounded-2xl border border-black/[0.06] bg-[#fafafa] p-4">
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 shrink-0 overflow-hidden rounded-lg ring-1 ring-black/[0.06]">
                  {/* <SkyCanvas
                    cell={8}
                    drift={40}
                    clouds={false}
                    seedOffset={12}
                  /> */}
                  <SkyCanvas
                    cell={6}
                    drift={0}
                    clouds={false}
                    cover={0.82}
                    dither={0.55}
                   seedOffset={12}
                   />
                </div>
                <span className="text-[13px] font-medium text-[#525252]">
                  Ask about my practice
                </span>
              </div>

              <div className="mt-3.5 flex flex-wrap gap-2">
                {PRACTICE_QA.map((item, idx) => {
                  const active = selectedQuestion === idx;
                  return (
                    <button
                      key={item.q}
                      type="button"
                      onClick={() => setSelectedQuestion(active ? null : idx)}
                      style={
                        active
                          ? {
                              backgroundColor: palette.tint,
                              color: palette.ink,
                            }
                          : undefined
                      }
                      className={`cursor-pointer rounded-xl px-3 py-1.5 text-left text-[12.5px] font-medium transition-colors ${
                        active
                          ? "ring-1 ring-black/[0.06]"
                          : "bg-black/[0.045] text-[#262626] hover:bg-black/[0.08]"
                      }`}
                    >
                      {item.q}
                    </button>
                  );
                })}
              </div>

              {selectedQuestion !== null && (
                <p className="mt-3.5 border-t border-black/[0.06] pt-3 text-[13.5px] leading-[1.55] text-[#404040]">
                  {PRACTICE_QA[selectedQuestion].a}
                </p>
              )}
            </div>
          </div>
        </section>

         <AboutShowcaseGrid />
        </main>
      <FooterSection />
    </div>
  );
}