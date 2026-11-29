"use client";

import { useState, useEffect } from "react";
import { Play, Pause } from "lucide-react";

const techItems = [
  "HTML5",
  "CSS3",
  "JAVASCRIPT",
  "REACT",
  "NEXT.JS",
  "PYTHON",
  "MYSQL",
  "GIT",
  "AI TOOLS",
  "CANVA",
  "PHOTOSHOP",
  "PREMIERE PRO",
  "EXCEL",
  "PROBLEM SOLVING",
];

export default function TechStackMarquee() {
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsPaused(true);
    }
  }, []);

  return (
    <div
      className="w-full bg-[#090909] text-white py-4 sm:py-5 overflow-hidden border-y border-zinc-800 select-none relative group"
      aria-label="Technical stack overview marquee"
    >
      <div
        className="flex w-max animate-marquee group-hover:[animation-play-state:paused]"
        style={isPaused ? { animationPlayState: "paused" } : undefined}
      >
        <div className="flex items-center gap-6 sm:gap-10 px-4 sm:px-6">
          {techItems.map((item, i) => (
            <span key={i} className="flex items-center gap-6 sm:gap-10">
              <span className="font-black text-sm sm:text-base md:text-lg tracking-widest uppercase font-mono text-zinc-200">
                {item}
              </span>
              <span className="text-[#ED0712] font-black text-xs sm:text-sm" aria-hidden="true">
                •
              </span>
            </span>
          ))}
        </div>

        <div className="flex items-center gap-6 sm:gap-10 px-4 sm:px-6" aria-hidden="true">
          {techItems.map((item, i) => (
            <span key={`dup-${i}`} className="flex items-center gap-6 sm:gap-10">
              <span className="font-black text-sm sm:text-base md:text-lg tracking-widest uppercase font-mono text-zinc-200">
                {item}
              </span>
              <span className="text-[#ED0712] font-black text-xs sm:text-sm">
                •
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Accessible Pause/Play control button */}
      <div className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20">
        <button
          type="button"
          onClick={() => setIsPaused(!isPaused)}
          aria-label={isPaused ? "Play tech stack marquee" : "Pause tech stack marquee"}
          className="px-2.5 py-1 rounded bg-zinc-900/90 border border-zinc-700/80 hover:bg-zinc-800 text-[11px] font-mono font-bold text-zinc-300 hover:text-white flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED0712] cursor-pointer"
        >
          {isPaused ? (
            <>
              <Play className="w-3 h-3 text-[#ED0712]" aria-hidden="true" />
              <span>PLAY</span>
            </>
          ) : (
            <>
              <Pause className="w-3 h-3 text-[#ED0712]" aria-hidden="true" />
              <span>PAUSE</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
