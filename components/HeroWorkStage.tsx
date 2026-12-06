"use client";

import { useLayoutEffect, useRef } from "react";

const PEEK_PX = 80; // Hero cloud default peek
const WORK_PAD_TOP = 24; // Rt = 24px
const PULL_PX = PEEK_PX + WORK_PAD_TOP; // 104px

export function HeroWorkStage({
  hero,
  work,
  children,
}: {
  hero: React.ReactNode;
  work: React.ReactNode;
  children: React.ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const workRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const workEl = workRef.current;
    if (!root || !workEl) return;

    root.style.setProperty("--pull", `${PULL_PX}px`);

    const syncWorkHeight = () => {
      root.style.setProperty("--work", `${workEl.offsetHeight}px`);
    };

    syncWorkHeight();
    const ro = new ResizeObserver(syncWorkHeight);
    ro.observe(workEl);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={rootRef} className="relative w-full overflow-x-clip bg-white">
      {/* Hero stage sits above Work visually (z-20) with pointer-events-none so Work stays clickable */}
      <div className="pointer-events-none relative z-20 w-full">{hero}</div>

      {/* Exact sticky formula: stays static at bottom (100vh - 104px) while hero scrolls, then releases */}
      <div
        ref={workRef}
        style={{
          position: "sticky",
          bottom: "calc(var(--pull, 104px) - var(--work, 1200px))",
          marginTop: "calc(-1 * var(--pull, 104px))",
        }}
        className="relative z-10 w-full bg-white"
      >
        {work}
      </div>

      {/* Remaining sections below Work */}
      <div className="relative z-20 w-full bg-white">{children}</div>
    </div>
  );
}