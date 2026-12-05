"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Plus } from "lucide-react";

const FAQS = [
  {
    q: "How did you get into design?",
    a: [
      "I've loved sci-fi and tech since I was a kid, and my favourite game was Minecraft. That's where I learned to think in systems: a few simple blocks, and rules you can build anything from.",
      "At 17 I wanted to build my own, so I tried to learn Swift from a tutorial. The app it built was pastel shapes with drop shadows, and I couldn't stand it, so I redesigned it before I'd finished learning the code. Looking for how an interface should look, I found a design community online that didn't know my name. I felt part of it anyway, and I stayed.",
    ],
  },
  {
    q: "What's your main thing?",
    a: [
      "Design first, then the system underneath, in code. I make founders' products easy to get, so customers buy and investors say yes.",
      "Honestly, I'm more of a people person than a design person. Design is the best excuse I've found to get what's in someone's head out where everyone can see it, and then argue about the spacing.",
    ],
  },
  {
    q: "Where are you based?",
    a: [
      "Currently based in Seoul 🇰🇷. Before that, five years in The Hague in the Netherlands, and originally from a small village in Poland.",
    ],
  },
  {
    q: "Where do you see yourself in the future?",
    a: [
      "Somewhere fast and lively, San Francisco could be great, at a startup I believe in, with a GOATed team. Getting as good at the craft as I can, and building the community with designers in my spare time: events, dinners and some fun hangouts.",
      "Outside the 12-hour workdays, some time for art, and of course lots of running ;)",
    ],
  },
  {
    q: "How can I get in touch?",
    a: [
      "Book a call from the bar, or email andreaskruszakin@gmail.com. Tell me what you're building and where it's hard to get. I write back.",
      "And if your question isn't up here, ask the cloud. I hate talking about myself, so I taught it to do that for me.",
    ],
  },
];

function MiniCloudIcon() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = ["#00A3FF", "#66C7FF", "#B8E6FF", "#FFFFFF"];
    let raf = 0;
    const render = (now: number) => {
      const t = Math.floor(now / 380);
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const n = Math.sin((c + t * 0.4) * 1.3 + r * 0.9) * 0.5 + 0.5;
          ctx.fillStyle = palette[Math.min(3, Math.floor(n * 4))];
          ctx.fillRect(c * 4, r * 4, 4, 4);
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={28}
      height={28}
      aria-hidden="true"
      className="h-7 w-7 shrink-0 rounded-[6px]"
    />
  );
}

export function SmallTalkSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState<string | null>(null);

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q) return;
    const lower = q.toLowerCase();
    if (lower.includes("tool") || lower.includes("stack") || lower.includes("code")) {
      setReply("Mostly React, TypeScript, Next.js, custom Canvas/WebGL shaders, and Cheval Studio for prototyping.");
    } else if (lower.includes("hire") || lower.includes("work") || lower.includes("available")) {
      setReply("Book a call from the top bar or email andreaskruszakin@gmail.com with what you're building.");
    } else {
      setReply("Good question — Andreas builds systems and interfaces that help teams ship faster. Email andreaskruszakin@gmail.com and he'll write back himself.");
    }
    setQuestion("");
  };

  return (
    <section
      id="small-talk"
      className="relative z-20 mx-auto max-w-[1360px] bg-white px-6 py-24 sm:px-10"
    >
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
        {/* Left Sticky Heading */}
        <div className="lg:sticky lg:top-28 lg:col-span-5">
          <h2 className="font-sans text-[clamp(2.8rem,5.5vw,4.5rem)] leading-none font-medium tracking-[-0.035em] text-[#0d0d0d]">
            Small talk
          </h2>
          <p className="mt-4 max-w-[300px] text-[15px] leading-[1.5] text-[#666666]">
            The short ones are here. For anything else, ask the cloud.
          </p>
        </div>

        {/* Right FAQ Accordion + Ask the Cloud */}
        <div className="flex flex-col gap-3 lg:col-span-7">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl bg-[#f7f7f7] transition-colors hover:bg-[#f2f2f2]"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="text-[16px] font-medium text-[#0d0d0d]">
                    {item.q}
                  </span>
                  <Plus
                    className={`h-5 w-5 shrink-0 text-[#525252] transition-transform duration-200 ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-3.5 px-6 pb-6 text-[15px] leading-[1.6] text-[#525252]">
                        {item.a.map((para, i) => (
                          <p key={i}>
                            {para.includes("andreaskruszakin@gmail.com") ? (
                              <>
                                {para.split("andreaskruszakin@gmail.com")[0]}
                                <a
                                  href="mailto:andreaskruszakin@gmail.com"
                                  className="text-[#0d0d0d] underline underline-offset-4"
                                >
                                  andreaskruszakin@gmail.com
                                </a>
                                {para.split("andreaskruszakin@gmail.com")[1]}
                              </>
                            ) : (
                              para
                            )}
                          </p>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          {/* Ask the Cloud Input Bar */}
          <form
            onSubmit={handleAsk}
            className="mt-1 rounded-2xl bg-[#f7f7f7] p-3 ring-1 ring-black/[0.04]"
          >
            <div className="flex items-center gap-3 pl-2">
              <MiniCloudIcon />
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask the cloud anything else"
                className="w-full bg-transparent text-[15px] text-[#0d0d0d] placeholder:text-[#8c8c8c] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Ask the cloud"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                  question.trim()
                    ? "bg-[#0d0d0d] text-white"
                    : "bg-[#e5e5e5] text-[#8c8c8c]"
                }`}
              >
                <ArrowUp className="h-4 w-4 stroke-[2.2]" />
              </button>
            </div>

            {reply && (
              <p className="mt-3 border-t border-black/[0.06] px-2 pt-3 text-[14px] leading-[1.55] text-[#404040]">
                {reply}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}