"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface DepthLayerProps {
  depth: "foreground" | "midground" | "background";
  children: React.ReactNode;
  className?: string;
}

export default function DepthLayer({
  depth,
  children,
  className = "",
}: DepthLayerProps) {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Respect prefers-reduced-motion & mobile screens (no parallax overhead on touch devices)
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(max-width: 767px)").matches
    ) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // Restrained, subtle parallax movement inspired by Apple product storytelling
    const speedMap = {
      foreground: 18,
      midground: 10,
      background: 5,
    };

    const speed = speedMap[depth];

    const ctx = gsap.context(() => {
      if (!layerRef.current) return;

      gsap.fromTo(
        layerRef.current,
        { y: speed },
        {
          y: -speed,
          ease: "none",
          scrollTrigger: {
            trigger: layerRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        }
      );
    }, layerRef);

    return () => ctx.revert();
  }, [depth]);

  return (
    <div ref={layerRef} className={`depth-layer depth-${depth} ${className}`}>
      {children}
    </div>
  );
}
