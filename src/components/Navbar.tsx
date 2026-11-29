"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { scrollToSection } from "@/lib/scroll";

const navItems = [
  { label: "HOME", href: "#home", id: "home" },
  { label: "WORK", href: "#work", id: "work" },
  { label: "SERVICES", href: "#services", id: "services" },
  { label: "ABOUT", href: "#about", id: "about" },
  { label: "SKILLS", href: "#skills", id: "skills" },
  { label: "CONTACT", href: "#contact", id: "contact" },
];

interface NavbarProps {
  onNavigate?: (href: string) => void;
}

export default function Navbar({ onNavigate }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { root: null, rootMargin: "-20% 0px -40% 0px", threshold: 0.15 }
    );

    ["home", "work", "services", "about", "skills", "contact"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);


  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMenuOpen(false);
    if (onNavigate) {
      onNavigate(href);
    } else {
      scrollToSection(href);
    }
  };

  return (
    <header className="fixed top-3 sm:top-4 left-0 right-0 z-50 flex justify-center pointer-events-none px-4 sm:px-6">
      <div
        className={`pointer-events-auto w-full max-w-[1160px] rounded-full transition-all duration-300 ease-out flex items-center justify-between ${scrolled
          ? "glass-nav-scrolled py-2 sm:py-2.5 px-3.5 sm:px-6"
          : "glass-nav-initial py-2.5 sm:py-3.5 px-4 sm:px-7"
          }`}
      >
        <a
          href="#home"
          onClick={(e) => handleNav(e, "#home")}
          className="brand-logo font-black text-sm sm:text-xl tracking-tight uppercase flex items-center gap-1.5 sm:gap-2 group"
          aria-label="THASZ homepage"
        >
          <img
            src="/icon.png"
            alt="THASZ Logo"
            className="w-5 h-5 sm:w-7 sm:h-7 rounded object-contain"
          />
          <span className="text-[#ED0712] text-sm sm:text-xl font-black">
            THASZ.
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-6 lg:gap-10" aria-label="Main navigation">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleNav(e, item.href)}
                className={`nav-link text-[11px] lg:text-[12px] font-extrabold tracking-[0.14em] uppercase transition-colors duration-200 relative py-1 flex items-center gap-1.5 ${isActive ? "text-[#ED0712] active" : "text-[#090909] hover:text-[#ED0712]"
                  }`}
                aria-current={isActive ? "page" : undefined}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#ED0712] animate-pulse" aria-hidden="true" />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/drive"
            onClick={() => {
              (window as Window & { __allowDriveEntry?: boolean }).__allowDriveEntry = true;
            }}
            style={{ color: "#ffffff" }}
            className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#090909] !text-white text-[9.5px] sm:text-[11px] font-extrabold tracking-wider uppercase transition-colors duration-200 hover:bg-[#ED0712] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED0712]"
          >
            <span aria-hidden="true">🚗</span>
            <span style={{ color: "#ffffff" }}>3D DRIVE</span>
          </Link>
          <a
            href="#contact"
            onClick={(e) => handleNav(e, "#contact")}
            className="inline-flex items-center justify-center px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#ED0712] text-white text-[9.5px] sm:text-[11px] font-extrabold tracking-wider uppercase transition-colors duration-200 hover:bg-[#c8050e] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED0712]"
          >
            GET STARTED
          </a>
        </div>
      </div>
    </header>
  );
}

