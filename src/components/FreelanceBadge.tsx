"use client";

import { scrollToSection } from "@/lib/scroll";

interface FreelanceBadgeProps {
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export default function FreelanceBadge({ onClick }: FreelanceBadgeProps) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) {
      onClick(e);
    } else {
      e.preventDefault();
      scrollToSection("#contact");
    }
  };

  return (
    <a
      href="#contact"
      onClick={handleClick}
      aria-label="Available for freelance projects"
      className="available-badge-wrapper group relative flex items-center justify-center aspect-square w-[clamp(74px,6.8vw,108px)] rounded-full transition-colors duration-200 select-none z-10"
      style={{ transformOrigin: "center" }}
    >
      <span className="absolute inset-0 rounded-full border-2 border-[#ED0712] transition-colors duration-300 group-hover:border-[#c8050e] group-hover:shadow-[0_0_18px_rgba(237,7,18,0.35)]" />
      <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#ED0712] z-10" />
      <span className="absolute bottom-[14%] right-[7%] w-1.5 h-1.5 rounded-full bg-[#ED0712] z-10" />
      <span className="absolute bottom-[14%] left-[7%] w-1.5 h-1.5 rounded-full bg-[#ED0712] z-10" />
      <span className="absolute inset-[6px] rounded-full border border-[#ED0712]/35 bg-[#F7F7F5] shadow-inner" />
      
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full animate-slow-spin pointer-events-none z-10"
        viewBox="0 0 100 100"
      >
        <path
          id="badge-text-path"
          d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
          fill="none"
        />
        <text className="text-[6px] font-mono font-bold tracking-[0.22em] uppercase fill-zinc-800">
          <textPath href="#badge-text-path" startOffset="0%">
            AVAILABLE • WEB DESIGN • DEVELOPMENT • OPEN TO WORK •
          </textPath>
        </text>
      </svg>

      <span className="relative z-20 flex flex-col items-center justify-center text-center uppercase leading-[0.86] pointer-events-none font-mono">
        <span className="text-[#090909] font-bold text-[clamp(7px,0.7vw,11px)] tracking-wider">
          Available
        </span>
        <span className="text-[#090909] font-bold text-[clamp(6px,0.55vw,9px)] tracking-wider">
          for
        </span>
        <span className="text-[#ED0712] font-black text-[clamp(7px,0.75vw,11px)] tracking-wider">
          Freelance
        </span>
      </span>
    </a>
  );
}
