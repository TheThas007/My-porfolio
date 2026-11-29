"use client";

import React from "react";
import { scrollToSection } from "@/lib/scroll";

interface PremiumCTAProps {
  label: string;
  href: string;
  variant?: "primary" | "secondary";
  ariaLabel?: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export default function PremiumCTA({
  label,
  href,
  variant = "primary",
  ariaLabel,
  onClick,
}: PremiumCTAProps) {
  const isPrimary = variant === "primary";

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) {
      onClick(e);
    } else if (href.startsWith("#")) {
      e.preventDefault();
      scrollToSection(href);
    }
  };

  return (
    <a
      href={href}
      onClick={handleClick}
      aria-label={ariaLabel || label}
      className={`group relative inline-flex min-h-[50px] sm:min-h-[54px] items-center justify-between gap-4 sm:gap-6 overflow-hidden rounded-full px-6 py-3 border font-black uppercase text-xs sm:text-sm tracking-wider transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED0712] focus-visible:ring-offset-2 ${
        isPrimary
          ? "border-[#ED0712] bg-[#ED0712] text-white shadow-[0_10px_24px_rgba(237,7,18,0.3)] hover:bg-[#c8050e] hover:border-[#c8050e]"
          : "border-gray-300 bg-white text-[#090909] shadow-sm hover:border-[#ED0712] hover:text-[#ED0712]"
      }`}
    >
      <span className="relative z-10 font-mono tracking-widest pointer-events-none">
        {label}
      </span>
      <span
        className={`relative z-10 grid aspect-square w-8 h-8 sm:w-9 sm:h-9 place-items-center rounded-full transition-colors duration-200 pointer-events-none ${
          isPrimary
            ? "bg-white/20 text-white"
            : "bg-zinc-100 text-[#090909] group-hover:bg-[#ED0712] group-hover:text-white"
        }`}
        aria-hidden="true"
      >
        <svg
          className="w-4 h-4 pointer-events-none"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M7 17L17 7M17 7H7M17 7V17"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </a>
  );
}
