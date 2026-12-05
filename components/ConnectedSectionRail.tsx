"use client";

import { useEffect, useState } from "react";

export interface RailSectionItem {
  id: string;
  label: string;
}

export function ConnectedSectionRail({
  items,
}: {
  items: RailSectionItem[];
}) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    const handleScroll = () => {
      const offset = window.innerHeight * 0.35;
      let current = items[0]?.id ?? "";
      for (const item of items) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offset) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [items]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <aside
      aria-label="Case study sections"
      className="sticky top-28 hidden self-start lg:block"
    >
      <div className="relative pl-5">
        <span
          aria-hidden="true"
          className="absolute top-2.5 bottom-2.5 left-[5px] w-[1.5px] bg-black/[0.1]"
        />

        <ul className="flex flex-col gap-2.5">
          {items.map((item, idx) => {
            const isActive = activeId === item.id;
            const isLastInGroup = idx === 3 || idx === 5 || idx === 7;

            return (
              <li
                key={item.id}
                className={`relative ${isLastInGroup ? "mb-3" : ""}`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-1/2 -left-[18px] h-2 w-2 -translate-y-1/2 rounded-full transition-all duration-200 ${
                    isActive
                      ? "scale-125 bg-[#00A3FF] ring-4 ring-[#00A3FF]/20"
                      : "bg-neutral-300"
                  }`}
                />

                <button
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`text-left text-[13px] leading-snug transition-colors ${
                    isActive
                      ? "font-medium text-[#0d0d0d]"
                      : "text-[#737373] hover:text-[#0d0d0d]"
                  }`}
                >
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}