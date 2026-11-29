"use client";

import { useEffect, useRef, useState } from "react";

interface SkillRowProps {
  no: string;
  code: string;
  name: string;
  value: number;
  featured?: boolean;
  accent?: boolean;
}

export default function SkillRow({
  no,
  code,
  name,
  value,
  featured = false,
  accent = false,
}: SkillRowProps) {
  const [hasAnimated, setHasAnimated] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setHasAnimated(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasAnimated(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    if (rowRef.current) {
      observer.observe(rowRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={rowRef}
      className={`group skill-row-item relative p-4 sm:p-5 border transition-all duration-300 rounded-sm ${
        accent
          ? "bg-[#ED0712] text-white border-[#ED0712] hover:bg-[#c8050e]"
          : featured
          ? "bg-[#090909] text-white border-zinc-800 hover:border-[#ED0712]"
          : "bg-white text-[#090909] border-gray-300 hover:border-[#ED0712]"
      }`}
      aria-label={`${name}: ${value}% proficiency`}
    >
      <div className="flex items-center justify-between gap-2.5 sm:gap-3 mb-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 my-auto">
          <span
            className={`font-mono font-black text-xs sm:text-sm tracking-wider shrink-0 flex items-center justify-center ${
              accent ? "text-white/80" : "text-[#ED0712]"
            }`}
          >
            {no}
          </span>
          <span
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded shrink-0 flex items-center justify-center font-mono font-bold text-xs uppercase border ${
              accent
                ? "bg-white/20 text-white border-white/30"
                : featured
                ? "bg-zinc-800 text-white border-zinc-700"
                : "bg-zinc-100 text-[#090909] border-zinc-200"
            }`}
            aria-hidden="true"
          >
            {code}
          </span>
          <h4
            className={`font-black text-[11px] sm:text-base tracking-tight uppercase font-mono leading-none flex items-center my-auto ${
              accent || featured ? "text-white" : "text-[#090909]"
            }`}
          >
            {name}
          </h4>
        </div>
        <span
          className={`font-mono font-black text-sm sm:text-lg tracking-wider shrink-0 flex items-center my-auto ${
            accent ? "text-white" : "text-[#ED0712]"
          }`}
        >
          {value}%
        </span>
      </div>

      <div
        className={`w-full h-2 rounded-full overflow-hidden ${
          accent ? "bg-black/20" : featured ? "bg-zinc-800" : "bg-gray-200"
        }`}
        aria-hidden="true"
      >
        <div
          className={`h-full transition-all duration-1000 ease-out origin-left rounded-full ${
            accent ? "bg-white" : "bg-[#ED0712]"
          }`}
          style={{ width: hasAnimated ? `${value}%` : "0%" }}
        />
      </div>
    </div>
  );
}
