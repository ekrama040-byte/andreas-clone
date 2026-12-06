"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type SkyThemeId = "blue" | "orange" | "pink" | "green" | "purple";

export interface SkyPalette {
  id: SkyThemeId;
  label: string;
  swatch: string;
  deep: string;  // --sky-deep (--palette-blue)
  mid: string;   // --sky-mid  (--palette-blue-light)
  pale: string;  // --sky-pale (#FFF)
  tint: string;  // soft pill background
  ink: string;   // pill text accent
}

export const SKY_PALETTES: Record<SkyThemeId, SkyPalette> = {
  blue: {
    id: "blue",
    label: "Blue",
    swatch: "#00AAFF",
    deep: "#00AAFF",
    mid: "#77CCFF",
    pale: "#FFFFFF",
    tint: "#E8F6FF",
    ink: "#0077CC",
  },
  orange: {
    id: "orange",
    label: "Orange",
    swatch: "#FF9900",
    deep: "#FF9900",
    mid: "#FFBB66",
    pale: "#FFFFFF",
    tint: "#FFF3DC",
    ink: "#B45309",
  },
  pink: {
    id: "pink",
    label: "Pink",
    swatch: "#FF44AA",
    deep: "#FF44AA",
    mid: "#FF88CC",
    pale: "#FFFFFF",
    tint: "#FFE8F5",
    ink: "#C21875",
  },
  green: {
    id: "green",
    label: "Green",
    swatch: "#44CC88",
    deep: "#44CC88",
    mid: "#88CCAA",
    pale: "#FFFFFF",
    tint: "#E3FCEB",
    ink: "#15803D",
  },
  purple: {
    id: "purple",
    label: "Purple",
    swatch: "#8800FF",
    deep: "#8800FF",
    mid: "#BB33FF",
    pale: "#FFFFFF",
    tint: "#F3E8FF",
    ink: "#6D28D9",
  },
};

export const SKY_THEME_ORDER: SkyThemeId[] = [
  "blue",
  "orange",
  "pink",
  "green",
  "purple",
];

interface SkyThemeContextValue {
  themeId: SkyThemeId;
  palette: SkyPalette;
  seed: number;
  setThemeId: (id: SkyThemeId) => void;
  regenerateSky: () => void;
}

const SkyThemeContext = createContext<SkyThemeContextValue | null>(null);

export function SkyThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeId, setThemeIdState] = useState<SkyThemeId>("blue");
  const [seed, setSeed] = useState<number>(17);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("sky-theme-id") as SkyThemeId | null;
      if (saved && saved in SKY_PALETTES) setThemeIdState(saved);
      const savedSeed = Number(window.localStorage.getItem("sky-theme-seed"));
      if (Number.isFinite(savedSeed) && savedSeed > 0) setSeed(savedSeed);
    } catch {}
  }, []);

  const palette = SKY_PALETTES[themeId];

  useEffect(() => {
    const root = document.documentElement;
    if (themeId === "blue") {
      root.removeAttribute("data-ink");
    } else {
      root.setAttribute("data-ink", themeId);
    }
    root.style.setProperty("--sky-deep", palette.deep);
    root.style.setProperty("--sky-mid", palette.mid);
    root.style.setProperty("--sky-pale", palette.pale);
    root.style.setProperty("--sky-primary", palette.deep);
    root.style.setProperty("--sky-light", palette.mid);
    root.style.setProperty("--sky-tint", palette.tint);
    root.style.setProperty("--sky-ink", palette.ink);
  }, [themeId, palette]);

  const setThemeId = (id: SkyThemeId) => {
    setThemeIdState(id);
    try {
      window.localStorage.setItem("sky-theme-id", id);
    } catch {}
  };

  const regenerateSky = () => {
    setSeed((prev) => {
      const next = prev + 13;
      try {
        window.localStorage.setItem("sky-theme-seed", String(next));
      } catch {}
      return next;
    });
  };

  const value = useMemo(
    () => ({ themeId, palette, seed, setThemeId, regenerateSky }),
    [themeId, palette, seed]
  );

  return (
    <SkyThemeContext.Provider value={value}>
      {children}
    </SkyThemeContext.Provider>
  );
}

export function useSkyTheme() {
  const ctx = useContext(SkyThemeContext);
  if (!ctx) {
    return {
      themeId: "blue" as SkyThemeId,
      palette: SKY_PALETTES.blue,
      seed: 17,
      setThemeId: () => {},
      regenerateSky: () => {},
    };
  }
  return ctx;
}