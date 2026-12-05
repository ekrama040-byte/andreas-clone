"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export function PageMinimizeTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const [phase, setPhase] = useState<"minimizing" | "opening" | "settled">(
    "minimizing"
  );

  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase("opening"), 180);
    const t2 = window.setTimeout(() => setPhase("settled"), 680);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  const targetStyle =
    phase === "minimizing"
      ? {
          scale: 0.9,
          borderRadius: "36px",
          y: 12,
        }
      : phase === "opening"
        ? {
            scale: 1,
            borderRadius: "0px",
            y: 0,
          }
        : {
            scale: 1,
            borderRadius: "0px",
            y: 0,
          };

  return (
    <div className="min-h-screen w-full bg-[#00A3FF]">
      <motion.div
        initial={{ scale: 0.96, borderRadius: "28px", y: 8 }}
        animate={targetStyle}
        transition={{
          duration: phase === "minimizing" ? 0.18 : 0.48,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="min-h-screen w-full overflow-x-clip bg-white shadow-2xl"
      >
        {children}
      </motion.div>
    </div>
  );
}