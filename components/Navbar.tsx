"use client";

import { useId, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/about" },
  { label: "Writing", href: "/writing" },
  { label: "Play", href: "/play" },
] as const;

const HORSE_PATH =
  "M9.29116 0.0272083C9.42217 -0.0531878 9.587 0.0557584 9.5646 0.207872L9.4767 0.804552C9.45612 0.946414 9.61877 1.04135 9.73256 0.953966L10.8898 0.0652943C11.0134 -0.0292278 11.1912 0.06617 11.1808 0.221544L11.1134 1.23424C11.1052 1.35849 11.1683 1.47645 11.2736 1.54381C13.3379 2.86506 13.9644 5.08507 14.5021 8.11608C14.5302 8.27431 14.6658 8.39045 14.8263 8.39049H20.2843C20.7596 8.39059 21.276 8.67581 21.7824 9.12682C22.2892 9.57833 22.7886 10.1971 23.2277 10.8671C23.6669 11.5371 24.0471 12.2597 24.3175 12.9169C24.5877 13.5736 24.7492 14.1672 24.7492 14.5809C24.7491 15.3511 24.5303 15.7315 24.2951 15.9169C24.0609 16.1011 23.8122 16.0905 23.7521 16.0848C23.7435 16.084 23.7349 16.0839 23.7267 16.0838H19.6798C19.6052 16.0838 19.5497 16.0181 19.5255 15.9452C19.5014 15.8721 19.5055 15.7841 19.5587 15.7333C19.9361 15.3728 20.4523 14.6774 20.6574 13.4608C20.7423 12.9568 20.6679 12.5647 20.508 12.2938C20.3479 12.023 20.1013 11.8725 19.8419 11.8495C19.3244 11.8039 18.7441 12.2675 18.6857 13.3241C18.582 15.2001 18.662 19.0292 18.6818 19.8856C18.6838 19.9873 18.6015 20.0682 18.5001 20.0682H15.7453C15.6453 20.0682 15.5638 19.9874 15.5636 19.8876V15.1991C15.5636 15.111 15.4925 15.0392 15.4044 15.0389H14.7111C14.6229 15.0391 14.552 15.1092 14.5519 15.1971V19.8876C14.5518 19.9875 14.4702 20.0682 14.3703 20.0682H11.0949C10.9804 20.068 10.8951 19.9626 10.9181 19.8505L11.8673 15.2313C11.8877 15.1323 11.812 15.0393 11.7111 15.0389H9.03237C8.9441 15.0389 8.87221 15.1108 8.87221 15.1991V15.9422C8.87233 16.0144 8.92078 16.0777 8.99038 16.0965L10.2082 16.4227C10.2872 16.444 10.3428 16.5157 10.3429 16.5975V18.5184C10.3429 18.6184 10.2612 18.7 10.1613 18.7001H6.49624C6.39623 18.7001 6.31465 18.6184 6.3146 18.5184V15.6229C6.3146 15.4968 6.14303 15.4594 6.09096 15.5741L4.15639 19.8612C4.09956 19.9871 3.97418 20.0681 3.83608 20.0682H0.180807C0.0451768 20.0679 -0.0419036 19.924 0.0206503 19.8036L7.2521 5.88561C7.30736 5.77924 7.23033 5.65229 7.11049 5.65221H4.70131C4.61168 5.65221 4.53739 5.58666 4.5226 5.50182L4.51967 5.46471L4.6476 1.60729C4.65089 1.50973 4.73066 1.43256 4.82827 1.43248H6.95913C6.98855 1.43246 7.01802 1.42441 7.04311 1.40904L9.29116 0.0272083ZM8.23256 2.33776C8.04454 2.33796 7.89192 2.49054 7.89174 2.67858C7.89174 2.86676 8.04443 3.01919 8.23256 3.0194C8.42088 3.0194 8.57436 2.86689 8.57436 2.67858C8.57419 2.49041 8.42077 2.33776 8.23256 2.33776Z";

const CLIPS = {
  leg: "-2,11.45 6.2,15.37 6.2,19.23 -2.29,15.1",
  hoof: "-2.18,14.89 6.2,18.95 6.2,22 -2.18,22",
  head: "-2,10.01 16,2.15 16,-4 -2,-4",
  tail: "19.2,25 19.2,14.5 19.84,11.85 24.53,6.4 30,6.4 30,25",
} as const;

const MASK_CUTOUTS = {
  leg: "-2,11.8 6.2,15.7 6.2,22 -2,22",
  head: "-2,5.72 7.4,5.72 16,1.35 16,-4 -2,-4",
  tail: "19.2,25 19.2,14.5 19.84,11.85 28.14,6.4 30,6.4 30,25",
} as const;

function HorseLogo({ size = 21 }: { size?: number }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const rawId = useId();
  const id = `nav-horse-${rawId.replace(/\W/g, "")}`;

  const triggerPlay = () => {
    const svg = svgRef.current;
    if (!svg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    svg.classList.add("play");
  };

  const handleAnimationEnd = () => {
    svgRef.current?.classList.remove("play");
  };

  return (
    <svg
      ref={svgRef}
      width={(size * 25) / 21}
      height={size}
      viewBox="0 0 25 21"
      fill="currentColor"
      aria-hidden="true"
      onPointerEnter={triggerPlay}
      onAnimationEnd={handleAnimationEnd}
      className="nav-horse-svg text-[#0d0d0d]"
    >
      <defs>
        <mask
          id={`${id}-body`}
          maskUnits="userSpaceOnUse"
          x="-5"
          y="-5"
          width="35"
          height="31"
        >
          <rect x="-5" y="-5" width="35" height="31" fill="white" />
          <g fill="black">
            <polygon points={MASK_CUTOUTS.leg} />
            <polygon points={MASK_CUTOUTS.head} />
            <polygon points={MASK_CUTOUTS.tail} />
          </g>
        </mask>
        {(Object.keys(CLIPS) as Array<keyof typeof CLIPS>).map((part) => (
          <clipPath key={part} id={`${id}-${part}`}>
            <polygon points={CLIPS[part]} />
          </clipPath>
        ))}
      </defs>

      {/* Resting static mark */}
      <path className="whole" d={HORSE_PATH} />

      {/* Articulated rig shown during hover animation */}
      <g className="rig">
        <path d={HORSE_PATH} mask={`url(#${id}-body)`} />
        <g className="head">
          <path d={HORSE_PATH} clipPath={`url(#${id}-head)`} />
        </g>
        <g className="leg">
          <path d={HORSE_PATH} clipPath={`url(#${id}-leg)`} />
          <circle cx="4.6" cy="14.6" r="1.6" />
          <circle cx="3.24" cy="17.51" r="1.78" />
          <g className="hoof">
            <path d={HORSE_PATH} clipPath={`url(#${id}-hoof)`} />
          </g>
        </g>
        <g className="curl">
          <path d={HORSE_PATH} clipPath={`url(#${id}-tail)`} />
        </g>
      </g>
    </svg>
  );
}

function slowScrollToY(targetY: number) {
  const startY = window.scrollY;
  const distance = targetY - startY;
  if (Math.abs(distance) < 2) return;

  const durationMs = Math.min(3400, Math.max(1400, Math.abs(distance) * 1.25));

  let rafId = 0;
  let startTime: number | null = null;
  let cancelled = false;

  const cancel = () => {
    cancelled = true;
    cancelAnimationFrame(rafId);
    cleanup();
  };

  const cleanup = () => {
    window.removeEventListener("wheel", cancel);
    window.removeEventListener("touchstart", cancel);
    window.removeEventListener("keydown", cancel);
  };

  window.addEventListener("wheel", cancel, { passive: true });
  window.addEventListener("touchstart", cancel, { passive: true });
  window.addEventListener("keydown", cancel, { passive: true });

  const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

  const step = (now: number) => {
    if (cancelled) return;
    if (startTime === null) startTime = now;

    const progress = Math.min((now - startTime) / durationMs, 1);
    const nextY = startY + distance * easeInOutSine(progress);
    window.scrollTo({ top: nextY, behavior: "instant" as ScrollBehavior });

    if (progress < 1) {
      rafId = requestAnimationFrame(step);
    } else {
      cleanup();
    }
  };

  rafId = requestAnimationFrame(step);
}

interface NavbarProps {
  visible?: boolean;
}

export function Navbar({ visible = true }: NavbarProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const handleWorkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("work");
    if (!target) return;

    e.preventDefault();
    const targetY = Math.max(
      0,
      target.getBoundingClientRect().top + window.scrollY
    );
    slowScrollToY(targetY);
  };

  return (
    <>
      <style>{`
        .nav-horse-svg {
          overflow: visible;
        }
        .nav-horse-svg .rig {
          visibility: hidden;
        }
        .nav-horse-svg .rig g {
          transform-box: view-box;
        }
        .nav-horse-svg .head { transform-origin: 7.2px 6px; }
        .nav-horse-svg .leg { transform-origin: 4.6px 14.6px; }
        .nav-horse-svg .hoof { transform-origin: 3.24px 17.51px; }
        .nav-horse-svg .curl { transform-origin: 19.84px 11.85px; }

        .nav-horse-svg.play .whole { visibility: hidden; }
        .nav-horse-svg.play .rig { visibility: visible; }
        .nav-horse-svg.play .head { animation: nav-horse-head 1500ms both; }
        .nav-horse-svg.play .leg { animation: nav-horse-leg 1500ms both; }
        .nav-horse-svg.play .hoof { animation: nav-horse-hoof 1500ms both; }
        .nav-horse-svg.play .curl { animation: nav-horse-curl 1500ms both; }

        @keyframes nav-horse-head {
          0% { transform: rotate(0deg); animation-timing-function: cubic-bezier(0.33, 1, 0.68, 1); }
          4% { transform: rotate(-1deg); animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }
          20% { transform: rotate(4deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
          40% { transform: rotate(3.5deg); animation-timing-function: cubic-bezier(0.55, 0, 1, 0.45); }
          58% { transform: rotate(0deg); animation-timing-function: cubic-bezier(0.33, 1, 0.68, 1); }
          62% { transform: rotate(-0.8deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
          70%, 100% { transform: rotate(0deg); }
        }
        @keyframes nav-horse-leg {
          0% { transform: rotate(0deg); animation-timing-function: cubic-bezier(0.33, 1, 0.68, 1); }
          6% { transform: rotate(-4deg); animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }
          22% { transform: rotate(64deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
          40% { transform: rotate(60deg); animation-timing-function: cubic-bezier(0.55, 0, 1, 0.45); }
          56% { transform: rotate(-3deg); animation-timing-function: cubic-bezier(0.33, 1, 0.68, 1); }
          62%, 100% { transform: rotate(0deg); }
        }
        @keyframes nav-horse-hoof {
          0%, 6% { transform: rotate(0deg); animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }
          24% { transform: rotate(-88deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
          40% { transform: rotate(-84deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
          52%, 100% { transform: rotate(0deg); }
        }
        @keyframes nav-horse-curl {
          0%, 46% { transform: rotate(0deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
          60% { transform: rotate(-20deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
          72% { transform: rotate(7deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
          82% { transform: rotate(-3deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
          91% { transform: rotate(1deg); animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
          100% { transform: rotate(0deg); }
        }
      `}</style>

      <motion.header
        initial={{ opacity: 1, y: 0 }}
        animate={{
          opacity: visible ? 1 : 0,
          y: visible ? 0 : -24,
          pointerEvents: visible ? "auto" : "none",
        }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-5 left-0 right-0 z-50 flex items-center justify-between px-6 sm:px-10"
      >
        {/* Left Navigation Pill */}
        <nav className="flex items-center gap-6 rounded-full bg-white/95 px-5 py-2.5 shadow-[0_2px_16px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.06] backdrop-blur-md">
          <Link
            href="/"
            aria-label="Home"
            className="flex items-center justify-center text-[#0d0d0d]"
          >
            <HorseLogo size={21} />
          </Link>

          <div className="flex items-center gap-5 text-[14px] font-medium tracking-[-0.01em]">
            {NAV_ITEMS.map((item) => {
              const isActive = item.href === pathname;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={
                    item.label === "Work" && isHome
                      ? handleWorkClick
                      : undefined
                  }
                  className={`transition-opacity duration-200 hover:opacity-40 ${
                    isHome || isActive
                      ? "text-[#0d0d0d]"
                      : "text-[#0d0d0d]/55"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Right CTA Pill + Arrow Circle */}
        <div className="flex items-center gap-2">
          <a
            href="#contact"
            className="rounded-full bg-[#0d0d0d] px-5 py-2.5 text-[14px] font-medium text-white shadow-[0_2px_14px_rgba(0,0,0,0.14)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            Book a call
          </a>
          <a
            href="#contact"
            aria-label="Book a call"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0d0d0d] text-white shadow-[0_2px_14px_rgba(0,0,0,0.14)] transition-transform hover:scale-105 hover:rotate-12 active:scale-95"
          >
            <ArrowUpRight className="h-4 w-4 stroke-[2.2]" />
          </a>
        </div>
      </motion.header>
    </>
  );
}