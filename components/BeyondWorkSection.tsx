"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { PillArrowLink } from "@/components/PillArrowLink";

interface GalleryItem {
  id: number;
  src: string;
  caption: string;
  aspect: "wide" | "tall" | "square";
}

// Mapped to public/image_1.png ... public/image_15.png
const GALLERY_ITEMS: GalleryItem[] = [
  { id: 1, src: "/image_1.png", caption: "Meeting Elon Musk", aspect: "wide" },
  { id: 2, src: "/image_2.png", caption: "Digital Creative Talent Awards 2026", aspect: "tall" },
  { id: 3, src: "/image_3.png", caption: "A Bay Area meetup, right before the group selfie", aspect: "wide" },
  { id: 4, src: "/image_4.png", caption: "A laugh between crits at the studio", aspect: "square" },
  { id: 5, src: "/image_5.png", caption: "Mobbin ambassadors at the Mobbin office", aspect: "wide" },
  { id: 6, src: "/image_6.png", caption: "Running a workshop, laptops open", aspect: "wide" },
  { id: 7, src: "/image_7.png", caption: "The crew at an Imperial event, caps on", aspect: "tall" },
  { id: 8, src: "/image_8.png", caption: "The team at Hackathon 2025", aspect: "wide" },
  { id: 9, src: "/image_9.png", caption: "Out in the sun with friends", aspect: "square" },
  { id: 10, src: "/image_10.png", caption: "A cold drink in the garden after a meetup", aspect: "tall" },
  { id: 11, src: "/image_11.png", caption: "Talking design with a room of students", aspect: "wide" },
  { id: 12, src: "/image_12.png", caption: "Cursor café, laptops out", aspect: "wide" },
  { id: 13, src: "/image_13.png", caption: "The last 25 metres of the TCS Amsterdam Marathon 2025", aspect: "tall" },
  { id: 14, src: "/image_14.png", caption: "Day three of a design festival, out in the sun", aspect: "wide" },
  { id: 15, src: "/image_15.png", caption: "Setting up the next talk at the lectern", aspect: "square" },
];

const ASPECT_CLASS: Record<GalleryItem["aspect"], string> = {
  wide: "aspect-[4/3] w-[205px] sm:w-[230px]",
  tall: "aspect-[3/4] w-[165px] sm:w-[190px]",
  square: "aspect-square w-[180px] sm:w-[205px]",
};

export function BeyondWorkSection() {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Orbit physics refs (60fps without React re-renders)
  const angleRef = useRef(0);
  const velocityRef = useRef(0);
  const draggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const lastXRef = useRef(0);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    const baseSpeed = 0.00018; // Slow, calm ambient rotation (rad/ms)

    const renderOrbit = (now: number) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;

      if (!draggingRef.current) {
        angleRef.current += baseSpeed * dt + velocityRef.current * dt;
        // Smooth friction decay after user drag
        velocityRef.current *= Math.pow(0.92, dt / 16);
        if (Math.abs(velocityRef.current) < 0.00001) velocityRef.current = 0;
      }

      const stage = stageRef.current;
      const w = stage ? stage.clientWidth : window.innerWidth;
      const h = stage ? stage.clientHeight : 720;

      // Elliptical orbit radii matching the wide ring
      const rx = Math.min(w * 0.44, 560);
      const ry = Math.min(h * 0.24, 165);
      const count = GALLERY_ITEMS.length;

      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const theta = angleRef.current + (i / count) * Math.PI * 2;
        const x = Math.cos(theta) * rx;
        // Depth: -1 (far back) to +1 (front)
        const depth = Math.sin(theta);
        // Subtle vertical wave + perspective Y
        const y = depth * ry + Math.sin(theta * 2) * 14 + 34;

        // Map depth [-1, 1] -> [0, 1]
        const norm = (depth + 1) / 2;

        const scale = 0.62 + norm * 0.46; // 0.62 in back -> 1.08 in front
        const opacity = 0.28 + Math.pow(norm, 1.35) * 0.72;
        const blur = depth < 0.05 ? Math.max(0, (0.05 - depth) * 3.4) : 0;

        // Back cards go behind the centered text + button (z = 32); front cards sweep in front
        const zIndex =
          depth < 0.05
            ? Math.round(10 + norm * 18)
            : Math.round(34 + norm * 20);

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = blur > 0.1 ? `blur(${blur.toFixed(2)}px)` : "none";
        el.style.zIndex = String(zIndex);
      }

      rafId = requestAnimationFrame(renderOrbit);
    };

    rafId = requestAnimationFrame(renderOrbit);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Let clicks on the "More about me" link pass through without starting a drag
    if ((e.target as HTMLElement).closest("a")) return;

    draggingRef.current = true;
    dragMovedRef.current = false;
    lastXRef.current = e.clientX;
    velocityRef.current = 0;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    if (Math.abs(dx) > 4) dragMovedRef.current = true;
    lastXRef.current = e.clientX;

    const deltaAngle = dx * 0.0032;
    angleRef.current += deltaAngle;
    velocityRef.current = deltaAngle / 16;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
  };

  return (
    <section
      id="beyond-work"
      className="relative z-20 w-full overflow-x-clip bg-white pt-0 pb-0"
    >
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative mx-auto flex h-[540px] w-full max-w-[1440px] items-center justify-center select-none sm:h-[600px] ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {/* Centered Headline, Copy & CTA (z-32 sits between back & front orbiting cards) */}
        <div className="pointer-events-none relative z-[32] -mt-12 flex max-w-[460px] flex-col items-center px-6 text-center">
          <h2 className="font-sans text-[clamp(3.6rem,8vw,6.8rem)] leading-[0.88] font-medium tracking-[-0.04em] text-[#0d0d0d]">
            <span className="block">Beyond</span>
            <span className="block">work</span>
          </h2>

          <p className="mt-7 text-[15px] leading-[1.55] text-[#525252] sm:text-[16px]">
            Always moving, rarely alone. Hosting design nights, doing ambassador
            work for{" "}
            <span className="inline-flex items-center gap-1 font-medium text-[#0d0d0d]">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-[4px] bg-[#0d0d0d] text-[9px] font-bold text-white">
                S
              </span>
              SpaceXSI
            </span>
            ,{" "}
            <span className="inline-flex items-center gap-1 font-medium text-[#0d0d0d]">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-[4px] bg-[#0d0d0d] text-[9px] font-bold text-white">
                M
              </span>
              Mobbin
            </span>{" "}
            and{" "}
            <span className="inline-flex items-center gap-1 font-medium text-[#0d0d0d]">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-[4px] bg-[#0d0d0d] text-[9px] font-bold text-white">
                II
              </span>
              ElevenLabs
            </span>
            , with many many laughs in between ;)
          </p>

          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="pointer-events-auto mt-6 flex justify-center"
          >
            <PillArrowLink href="/about" label="More about me" />
          </div>
        </div>

        {/* 15 Orbiting Photo Cards */}
        {GALLERY_ITEMS.map((item, idx) => (
          <button
            key={item.id}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            type="button"
            onClick={() => {
              if (!dragMovedRef.current) setSelected(item);
            }}
            aria-label={item.caption}
            className={`group absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[22px] bg-neutral-100 shadow-[0_12px_32px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.06] will-change-transform focus:outline-none sm:rounded-[28px] ${ASPECT_CLASS[item.aspect]}`}
          >
            <img
              src={item.src}
              alt={item.caption}
              draggable={false}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
            />
          </button>
        ))}
      </div>

      {/* Lightbox Modal on Card Click */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-2xl overflow-hidden rounded-3xl bg-white p-3 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close photo"
                className="absolute top-5 right-5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/75 text-white transition-transform hover:scale-105"
              >
                <X className="h-4 w-4" />
              </button>

              <img
                src={selected.src}
                alt={selected.caption}
                className="max-h-[75vh] w-full rounded-2xl object-contain"
              />
              <p className="px-3 pt-3 pb-2 text-center text-[14px] font-medium text-[#3a3a3a]">
                {selected.caption}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}