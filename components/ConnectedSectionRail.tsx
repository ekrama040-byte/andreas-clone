"use client";

import { useEffect, useRef, useState } from "react";

export interface RailGroup {
  items: { id: string; label: string }[];
}

export function ConnectedSectionRail({ groups }: { groups: RailGroup[] }) {
  const flatItems = groups.flatMap((g) => g.items);
  const [activeId, setActiveId] = useState<string>(flatItems[0]?.id ?? "");
  const [isHoveringRail, setIsHoveringRail] = useState(false);
  const [isScrollingDown, setIsScrollingDown] = useState(false);
  const [hasEnteredBody, setHasEnteredBody] = useState(false);
  const lastScrollYRef = useRef(0);
  const scrollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const onScroll = () => {
      const currentY = window.scrollY;
      setHasEnteredBody(currentY > 380);

      if (currentY > lastScrollYRef.current + 2) {
        setIsScrollingDown(true);
        if (scrollTimerRef.current) {
          window.clearTimeout(scrollTimerRef.current);
        }
        scrollTimerRef.current = window.setTimeout(() => {
          setIsScrollingDown(false);
        }, 700);
      }
      lastScrollYRef.current = currentY;

      const triggerY = window.innerHeight * 0.35;
      let current = flatItems[0]?.id ?? "";
      for (const item of flatItems) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= triggerY) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (scrollTimerRef.current) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, [flatItems]);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const visible = hasEnteredBody && (isHoveringRail || isScrollingDown);

  return (
    <aside
      aria-label="Section outline"
      onMouseEnter={() => setIsHoveringRail(true)}
      onMouseLeave={() => setIsHoveringRail(false)}
      className="sticky top-28 hidden self-start py-2 lg:block"
    >
      <div
        className={`flex flex-col gap-5 transition-all duration-300 ${
          visible
            ? "translate-x-0 opacity-100"
            : "-translate-x-2 opacity-35 hover:opacity-100"
        }`}
      >
        {groups.map((group, gIdx) => (
          <div key={gIdx} className="relative pl-4">
            {/* Continuous vertical line connecting items in the group */}
            {group.items.length > 1 && (
              <span
                aria-hidden="true"
                className="absolute top-1.5 bottom-1.5 left-[4px] w-[1px] bg-black/[0.14]"
              />
            )}

            <ul className="flex flex-col gap-2">
              {group.items.map((item) => {
                const isActive = activeId === item.id;

                return (
                  <li key={item.id} className="relative flex items-center">
                    {/* Moving vertical indicator bar on the connected line */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[13px] h-3.5 w-[2px] rounded-full transition-all duration-300 ${
                        isActive
                          ? "bg-[#0d0d0d] opacity-100"
                          : "bg-black/[0.18] opacity-60"
                      }`}
                    />

                    <button
                      type="button"
                      onClick={() => jumpTo(item.id)}
                      className={`text-left text-[12.5px] leading-tight transition-colors ${
                        isActive
                          ? "font-medium text-[#0d0d0d]"
                          : "text-[#8c8c8c] hover:text-[#0d0d0d]"
                      }`}
                    >
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </aside>
  );
}