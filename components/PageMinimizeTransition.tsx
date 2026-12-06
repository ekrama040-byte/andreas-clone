"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SkyCanvas } from "@/components/SkyCanvas";

const EASE_SCALE = "cubic-bezier(0.65, 0, 0.35, 1)";
const EASE_RISE = "cubic-bezier(0.23, 1, 0.32, 1)";

const DEPTH = 0.8;
const SHRINK_MS = 380;
const RISE_AT_MS = 300;
const RISE_MS = 460;
const GROW_MS = 420;
const SAFETY_RESET_MS = 4500;

export function PageMinimizeTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const outgoingRef = useRef<HTMLDivElement | null>(null);
  const incomingRef = useRef<HTMLDivElement | null>(null);

  const [transition, setTransition] = useState<{
    active: boolean;
    outgoingNode: React.ReactNode | null;
    outgoingScrollY: number;
    arrived: boolean;
  }>({
    active: false,
    outgoingNode: null,
    outgoingScrollY: 0,
    arrived: false,
  });

  const activeRef = useRef(false);
  const latestChildrenRef = useRef<React.ReactNode>(children);
  latestChildrenRef.current = children;

  const startPathRef = useRef(pathname);
  const startTimeRef = useRef(0);
  const safetyTimerRef = useRef<number | null>(null);

  const resetTransition = () => {
    if (safetyTimerRef.current) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    activeRef.current = false;
    setTransition({
      active: false,
      outgoingNode: null,
      outgoingScrollY: 0,
      arrived: false,
    });
  };

  // 1. Intercept internal link clicks -> freeze outgoing page & push route immediately
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href") || "";
      if (!rawHref.startsWith("/") || rawHref.startsWith("//")) return;

      const nextUrl = new URL(rawHref, window.location.origin);
      if (nextUrl.pathname === pathname) return;

      e.preventDefault();
      e.stopPropagation();

      if (activeRef.current) return;

      const dest = `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`;
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (reduced) {
        router.push(dest);
        return;
      }

      activeRef.current = true;
      startPathRef.current = pathname;
      startTimeRef.current = performance.now();

      setTransition({
        active: true,
        outgoingNode: latestChildrenRef.current,
        outgoingScrollY: window.scrollY,
        arrived: false,
      });

      // Start route navigation immediately while outgoing page shrinks (no setTimeout to get cancelled)
      router.push(dest, { scroll: false });

      // Safety fallback in case navigation fails or is aborted
      if (safetyTimerRef.current) window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = window.setTimeout(() => {
        if (activeRef.current) resetTransition();
      }, SAFETY_RESET_MS);
    };

    window.addEventListener("click", handleClick, true);
    return () => {
      window.removeEventListener("click", handleClick, true);
    };
  }, [pathname, router]);

  // 2. Shrink outgoing page (1 -> 0.8 in 380ms)
  useEffect(() => {
    if (!transition.active || !outgoingRef.current) return;
    outgoingRef.current.animate(
      [
        { transform: "scale(1)", borderRadius: "0px" },
        { transform: `scale(${DEPTH})`, borderRadius: "20px" },
      ],
      { duration: SHRINK_MS, easing: EASE_SCALE, fill: "forwards" }
    );
  }, [transition.active]);

  // 3. Detect when the new route mounts
  useEffect(() => {
    if (!activeRef.current || pathname === startPathRef.current) return;
    setTransition((prev) => (prev.arrived ? prev : { ...prev, arrived: true }));
  }, [pathname]);

  // 4. Slide incoming page up from bottom at 0.8 scale, then expand 0.8 -> 1
  useEffect(() => {
    if (!transition.active || !transition.arrived || !incomingRef.current) {
      return;
    }

    const el = incomingRef.current;
    let cancelled = false;

    const finishSequence = async () => {
      // Let React paint the new page inside the offscreen container before animating
      await new Promise((r) => requestAnimationFrame(r));
      if (cancelled) return;

      const elapsed = performance.now() - startTimeRef.current;
      const delay = Math.max(0, RISE_AT_MS - elapsed);

      const rise = el.animate(
        [
          {
            transform: `translateY(100%) scale(${DEPTH})`,
            borderRadius: "20px",
            opacity: 1,
          },
          {
            transform: `translateY(0) scale(${DEPTH})`,
            borderRadius: "20px",
            opacity: 1,
          },
        ],
        { duration: RISE_MS, delay, easing: EASE_RISE, fill: "both" }
      );

      try {
        await rise.finished;
      } catch {
        return;
      }
      if (cancelled) return;

      const grow = el.animate(
        [
          { transform: `scale(${DEPTH})`, borderRadius: "20px", opacity: 1 },
          { transform: "scale(1)", borderRadius: "0px", opacity: 1 },
        ],
        { duration: GROW_MS, easing: EASE_SCALE, fill: "forwards" }
      );

      try {
        await grow.finished;
      } catch {
        return;
      }
      if (cancelled) return;

      el.getAnimations().forEach((a) => a.cancel());
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      resetTransition();
    };

    finishSequence();
    return () => {
      cancelled = true;
    };
  }, [transition.active, transition.arrived]);

  // Idle state: normal document flow so window scroll & position: sticky work natively
  if (!transition.active) {
    return <div className="min-h-screen w-full bg-white">{children}</div>;
  }

  return (
    <div
      className="fixed inset-0 z-[120] h-[100dvh] w-full overflow-hidden"
      style={{ backgroundColor: "var(--sky-deep, #00AAFF)" }}
    >
      {/* Layer 0: Reference transition sky (cell 22, drift 40, clouds false) */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <SkyCanvas cell={22} drift={40} clouds={false} seedOffset={12} />
      </div>

      {/* Layer 1: Frozen outgoing page shrinking 1 -> 0.8 */}
      <div
        ref={outgoingRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden bg-white shadow-[0_24px_80px_rgba(0,0,0,0.18)] [contain:layout_paint] will-change-transform"
      >
        <div
          style={{ transform: `translateY(-${transition.outgoingScrollY}px)` }}
          className="w-full"
        >
          {transition.outgoingNode}
        </div>
      </div>

      {/* Layer 2: Arriving page starts offscreen at 0.8 scale, rises to override, then grows to 1 */}
      {transition.arrived && (
        <div
          ref={incomingRef}
          style={{
            transform: `translateY(100%) scale(${DEPTH})`,
            borderRadius: "20px",
          }}
          className="absolute inset-0 z-20 overflow-hidden bg-white shadow-[0_24px_80px_rgba(0,0,0,0.2)] [contain:layout_paint] will-change-transform"
        >
          {children}
        </div>
      )}
    </div>
  );
}