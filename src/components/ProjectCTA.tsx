"use client";

import { scrollToSection } from "@/lib/scroll";

interface ProjectCTAProps {
  href?: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export default function ProjectCTA({
  href = "#contact",
  onClick,
}: ProjectCTAProps) {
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
      className="view-all group w-full mt-6 min-h-[56px] sm:min-h-[64px] px-6 sm:px-8 bg-[#ED0712] hover:bg-[#090909] text-white flex justify-between items-center font-black text-xl sm:text-2xl md:text-3xl uppercase tracking-wider transition-colors duration-200 rounded-sm border border-[#ED0712] hover:border-[#090909] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ED0712]"
      aria-label="View all projects and start a project enquiry"
    >
      <span className="relative py-1 group-hover:text-white transition-colors duration-200">
        VIEW ALL PROJECTS
      </span>
      <span
        className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-white/40 flex items-center justify-center text-lg sm:text-xl font-black text-white group-hover:bg-[#ED0712] group-hover:border-[#ED0712] transition-colors duration-200"
        aria-hidden="true"
      >
        ↗
      </span>
    </a>
  );
}
