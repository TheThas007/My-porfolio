"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Home, Briefcase, FolderOpen, Mail } from "lucide-react";
import { scrollToSection } from "@/lib/scroll";

interface NavItem {
  id: string;
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  homeHash: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "home", href: "/", label: "Home", icon: Home, homeHash: "#home" },
  { id: "services", href: "/#services", label: "Services", icon: Briefcase, homeHash: "#services" },
  { id: "projects", href: "/#work", label: "Projects", icon: FolderOpen, homeHash: "#work" },
  { id: "contact", href: "/#contact", label: "Contact", icon: Mail, homeHash: "#contact" },
];

const SPRING = { type: "spring" as const, stiffness: 320, damping: 34, mass: 0.9 };

export default function MobileBottomNav() {
  const pathname = usePathname();
  const [activeId, setActiveId] = useState("home");
  const [visible, setVisible] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);
  const revealTimer = useRef<NodeJS.Timeout | null>(null);
  const isNavigating = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    setVisible(true);
    if (pathname === "/") {
      const hash = window.location.hash;
      const found = NAV_ITEMS.find((t) => t.homeHash === hash);
      setActiveId(found ? found.id : "home");
    } else {
      const found = NAV_ITEMS.find((t) => t.href === pathname);
      setActiveId(found ? found.id : "home");
    }
  }, [pathname]);

  const updateActiveSection = useCallback(() => {
    if (pathname !== "/") return;
    const scrollPos = window.scrollY + 250;
    for (const sectionId of ["home", "services", "work", "contact"]) {
      const el = document.getElementById(sectionId);
      if (el) {
        const top = el.offsetTop;
        const height = el.offsetHeight;
        if (scrollPos >= top && scrollPos < top + height) {
          const found = NAV_ITEMS.find((t) => t.homeHash === `#${sectionId}`);
          if (found) setActiveId(found.id);
          else if (sectionId === "home") setActiveId("home");
          break;
        }
      }
    }
  }, [pathname]);

  const handleScroll = useCallback(() => {
    if (ticking.current) return;
    ticking.current = true;
    requestAnimationFrame(() => {
      const currentY = window.scrollY;
      const diff = currentY - lastScrollY.current;
      if (!isNavigating.current) {
        if (currentY < 60) {
          setVisible(true);
        } else if (diff > 8) {
          setVisible(false);
        } else if (diff < -5) {
          setVisible(true);
        }
      }
      updateActiveSection();
      lastScrollY.current = currentY;
      ticking.current = false;
      if (revealTimer.current) clearTimeout(revealTimer.current);
      revealTimer.current = setTimeout(() => {
        setVisible(true);
        isNavigating.current = false;
      }, 700);
    });
  }, [updateActiveSection]);

  useEffect(() => {
    lastScrollY.current = window.scrollY;
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (revealTimer.current) clearTimeout(revealTimer.current);
    };
  }, [handleScroll]);

  const shouldAnimate = !prefersReducedMotion;

  return (
    <AnimatePresence>
      <motion.nav
        aria-label="Mobile navigation"
        role="navigation"
        className="mobile-bottom-nav"
        initial={false}
        animate={
          shouldAnimate
            ? { y: visible ? 0 : "130%", opacity: visible ? 1 : 0, scale: visible ? 1 : 0.96 }
            : { y: visible ? 0 : "130%", opacity: visible ? 1 : 0 }
        }
        transition={shouldAnimate ? SPRING : { duration: 0.01 }}
      >
        <div className="mobile-bottom-nav__glass">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  isNavigating.current = true;
                  setVisible(true);
                  setActiveId(item.id);
                  if (pathname === "/" && item.homeHash) {
                    e.preventDefault();
                    scrollToSection(item.homeHash);
                  }
                }}
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
                className="mobile-bottom-nav__item"
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-nav-active-capsule"
                    className="mobile-bottom-nav__capsule"
                    transition={shouldAnimate ? SPRING : { duration: 0 }}
                  />
                )}
                <motion.span
                  className="mobile-bottom-nav__icon-wrap"
                  whileTap={shouldAnimate ? { scale: 0.94 } : undefined}
                >
                  <Icon
                    className={`mobile-bottom-nav__icon ${
                      isActive ? "mobile-bottom-nav__icon--active" : "mobile-bottom-nav__icon--inactive"
                    }`}
                    strokeWidth={1.8}
                  />
                  {isActive && (
                    <motion.span
                      className="mobile-bottom-nav__dot"
                      initial={shouldAnimate ? { scale: 0, opacity: 0 } : undefined}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={shouldAnimate ? { type: "spring", stiffness: 500, damping: 25 } : { duration: 0 }}
                    />
                  )}
                </motion.span>
                <span
                  className={`mobile-bottom-nav__label ${
                    isActive ? "mobile-bottom-nav__label--active" : "mobile-bottom-nav__label--inactive"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </motion.nav>
    </AnimatePresence>
  );
}

