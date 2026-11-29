"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface AnimatedEyebrowProps {
  text: string;
  className?: string;
  showLine?: boolean;
}

export default function AnimatedEyebrow({
  text,
  className = "",
  showLine = false,
}: AnimatedEyebrowProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    if (animatedRef.current) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      animatedRef.current = true;
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (!containerRef.current) return;
      gsap.fromTo(
        containerRef.current,
        { opacity: 0, x: -12 },
        {
          opacity: 1,
          x: 0,
          duration: 0.5,
          ease: "power2.out",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 90%",
            toggleActions: "play none none none",
            once: true,
            onEnter: () => {
              animatedRef.current = true;
            },
          },
        }
      );

      if (lineRef.current) {
        gsap.fromTo(
          lineRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.5,
            ease: "power2.out",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 90%",
              toggleActions: "play none none none",
              once: true,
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
  }, []);

  return (
    <div
      ref={containerRef}
      className={`eyebrow flex items-center gap-2 ${className}`}
    >
      {showLine && (
        <span
          ref={lineRef}
          className="inline-block w-6 h-[2px] bg-[#ED0712] origin-left"
          aria-hidden="true"
        />
      )}
      <span>{text}</span>
    </div>
  );
}
