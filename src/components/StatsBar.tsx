"use client";

import { useEffect, useRef, useState } from "react";
import { StaggerContainer, StaggerItem } from "@/components/motion/ScrollReveal";

const statsData = [
  { target: 3, suffix: "+", label: "Years of experience" },
  { target: 20, suffix: "+", label: "Lifetime projects delivered" },
  { target: 20, suffix: "+", label: "Happy clients" },
  { target: 20, suffix: "+", label: "Smart systems built" },
];

export default function StatsBar() {
  const [counts, setCounts] = useState([0, 0, 0, 0]);
  const [hasAnimated, setHasAnimated] = useState(false);
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCounts(statsData.map((stat) => stat.target));
      setHasAnimated(true);
      return;
    }

    if (hasAnimated || !containerRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);

          const duration = 1500;
          const startTime = performance.now();

          const animate = (currentTime: number) => {
            const elapsedTime = currentTime - startTime;
            const progress = Math.min(elapsedTime / duration, 1);
            const easeOutProgress = 1 - Math.pow(1 - progress, 3);

            setCounts(statsData.map((stat) => Math.floor(easeOutProgress * stat.target)));

            if (progress < 1) {
              requestAnimationFrame(animate);
            } else {
              setCounts(statsData.map((stat) => stat.target));
            }
          };

          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [hasAnimated]);

  return (
    <section className="stats" aria-label="Career statistics" ref={containerRef}>
      <StaggerContainer className="stats-grid shell">
        {statsData.map((stat, idx) => (
          <StaggerItem key={stat.label} className="stat">
            <strong>
              {counts[idx]}
              {stat.suffix}
            </strong>
            <span>{stat.label}</span>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  );
}

