"use client";

import { useEffect, useState } from "react";
import { scrollToSection } from "@/lib/scroll";

export default function Footer() {
  const [timeString, setTimeString] = useState<string>("");
  const [currentYear, setCurrentYear] = useState<number>(2026);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentYear(now.getFullYear());
      const options: Intl.DateTimeFormatOptions = {
        timeZone: "Asia/Colombo",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      };
      setTimeString(new Intl.DateTimeFormat("en-US", options).format(now));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const scrollToTop = (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToSection("#home");
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    scrollToSection(href);
  };

  return (
    <footer className="footer bg-[#090909] text-white pt-10 sm:pt-16 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] md:pb-8 border-t border-zinc-800 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none opacity-10 bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:3rem_3rem]" />
      <div className="shell max-w-[1600px] mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 pb-10 sm:pb-16 border-b border-zinc-800">
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <a
                href="#home"
                onClick={scrollToTop}
                className="font-black text-3xl sm:text-5xl font-mono tracking-tighter uppercase text-white inline-flex items-center gap-3 mb-2 hover:text-[#ED0712] transition-colors"
              >
                <img
                  src="/icon.png"
                  alt="THASZ Logo"
                  className="w-9 h-9 sm:w-11 sm:h-11 rounded-md object-contain"
                />
                <span>
                  THASZ<span className="text-[#ED0712]">.</span>
                </span>
              </a>
              <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed font-sans max-w-md mb-4 font-normal">
                Crafting high-performance web applications, intelligent robotics systems, and bespoke digital experiences tailored for scale.
              </p>
              <div className="inline-flex items-center gap-2.5 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-full text-xs font-mono font-bold text-zinc-300">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span>AVAILABLE FOR WORLDWIDE PROJECTS & CONTRACTS</span>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-zinc-800/80 flex items-center justify-between text-xs font-mono text-zinc-400">
              <span>LOCATION: SRI LANKA 🇱🇰</span>
              <span className="text-white font-bold bg-zinc-900 px-3 py-1 rounded border border-zinc-800">
                {timeString || "11:15 AM"} (UTC+5:30)
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div>
              <h4 className="text-xs font-mono font-bold text-[#ED0712] uppercase tracking-widest mb-4">
                // SITEMAP
              </h4>
              <ul className="space-y-3 text-xs sm:text-sm font-mono font-extrabold uppercase">
                <li>
                  <a href="#home" onClick={scrollToTop} className="text-zinc-400 hover:text-white transition-colors">
                    01. Home
                  </a>
                </li>
                <li>
                  <a href="#work" onClick={(e) => handleNavClick(e, "#work")} className="text-zinc-400 hover:text-white transition-colors">
                    02. Featured Work
                  </a>
                </li>
                <li>
                  <a href="#services" onClick={(e) => handleNavClick(e, "#services")} className="text-zinc-400 hover:text-white transition-colors">
                    03. Services & Workflow
                  </a>
                </li>
                <li>
                  <a href="#about" onClick={(e) => handleNavClick(e, "#about")} className="text-zinc-400 hover:text-white transition-colors">
                    04. Philosophy & Bio
                  </a>
                </li>
                <li>
                  <a href="#skills" onClick={(e) => handleNavClick(e, "#skills")} className="text-zinc-400 hover:text-white transition-colors">
                    05. Technical Stack
                  </a>
                </li>
                <li>
                  <a href="#contact" onClick={(e) => handleNavClick(e, "#contact")} className="text-zinc-400 hover:text-white transition-colors">
                    06. Direct Contact
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-mono font-bold text-[#ED0712] uppercase tracking-widest mb-4">
                // EXPERTISE
              </h4>
              <ul className="space-y-3 text-xs sm:text-sm font-mono text-zinc-400">
                <li className="hover:text-white transition-colors">Full-Stack Web Apps</li>
                <li className="hover:text-white transition-colors">AI Voice & Automation</li>
                <li className="hover:text-white transition-colors">Robotics & Embedded C++</li>
                <li className="hover:text-white transition-colors">UI/UX & Design Systems</li>
                <li className="hover:text-white transition-colors">Ethical Hacking & Audit</li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h4 className="text-xs font-mono font-bold text-[#ED0712] uppercase tracking-widest mb-4">
                // CONNECT
              </h4>
              <ul className="space-y-3 text-xs sm:text-sm font-mono">
                <li>
                  <a
                    href="https://www.instagram.com/the.thasz/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-zinc-400 hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <span>Instagram</span>
                    <span className="text-[10px] text-zinc-500">↗</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/TheThas007"
                    target="_blank"
                    rel="noreferrer"
                    className="text-zinc-400 hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <span>GitHub</span>
                    <span className="text-[10px] text-zinc-500">↗</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.linkedin.com/in/selvananthan-thasmilan-41455b352/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-zinc-400 hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <span>LinkedIn</span>
                    <span className="text-[10px] text-zinc-500">↗</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://wa.me/94764847081"
                    target="_blank"
                    rel="noreferrer"
                    className="text-zinc-400 hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <span>WhatsApp</span>
                    <span className="text-[10px] text-emerald-400">◉</span>
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:thasmilan0@gmail.com"
                    className="text-zinc-400 hover:text-white transition-colors flex items-center gap-1.5 truncate"
                  >
                    <span>Email Direct</span>
                    <span className="text-[10px] text-zinc-500">✉</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-zinc-500">
          <div className="flex flex-wrap items-center gap-4 text-center sm:text-left">
            <span>© {currentYear} SELVANANTHAN THASMILAN.</span>
            <span className="hidden sm:inline">•</span>
            <span>BUILT WITH NEXT.JS, TAILWIND & GSAP</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={scrollToTop}
              className="flex items-center gap-2 text-xs font-mono font-bold text-white hover:text-[#ED0712] transition-colors group cursor-pointer"
              aria-label="Back to top of page"
            >
              <span>BACK TO TOP</span>
              <span className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 group-hover:border-[#ED0712] group-hover:bg-[#ED0712] group-hover:text-white flex items-center justify-center transition-all duration-300">
                ↑
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

