"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface AnimatedHeadingProps {
  as?: "h1" | "h2" | "h3" | "h4";
  lines: (string | React.ReactNode)[];
  className?: string;
  immediate?: boolean;
  stagger?: number;
}

export default function AnimatedHeading({
  as: Component = "h2",
  lines,
  className = "",
  immediate = false,
  stagger = 0.08,
}: AnimatedHeadingProps) {
  const containerRef = useRef<HTMLHeadingElement>(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    // Once this heading has animated in, keep it visually stable and do not re-run
    if (animatedRef.current) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      animatedRef.current = true;
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    const targets = containerRef.current?.querySelectorAll(".heading-line-inner");
    if (!targets || targets.length === 0) return;

    const ctx = gsap.context(() => {
      // Subtle Apple-style reveal: gentle vertical movement with opacity, keeping typography sharp
      if (immediate) {
        gsap.fromTo(
          targets,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger,
            ease: "power2.out",
            delay: 0.05,
            onComplete: () => {
              animatedRef.current = true;
            },
          }
        );
      } else {
        gsap.fromTo(
          targets,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger,
            ease: "power2.out",
            scrollTrigger: {
              trigger: containerRef.current,
              start: isMobile ? "top 92%" : "top 85%",
              toggleActions: "play none none none",
              once: true,
              onEnter: () => {
                animatedRef.current = true;
              },
            },
          }
        );
      }
    }, containerRef);

    return () => {
      if (!animatedRef.current) {
        ctx.revert();
      }
    };
  }, [immediate, stagger]);

  return (
    <Component ref={containerRef} className={`${className} overflow-hidden`}>
      {lines.map((line, idx) => (
        <span key={idx} className="block overflow-hidden">
          <span className="heading-line-inner block">
            {line}
          </span>
        </span>
      ))}
    </Component>
  );
}
