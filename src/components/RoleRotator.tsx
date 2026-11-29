"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

const roles = [
  "SOFTWARE DEVELOPER.",
  "ETHICAL HACKER.",
  "TECH ENTHUSIAST.",
];

export function AnimatedRole() {
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % roles.length);
    }, 2700);

    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  return (
    <div
      className="hero-role-rotator relative min-h-[1.75rem] sm:min-h-[2.8rem] w-full overflow-hidden my-1 sm:my-3 z-10"
      aria-live="polite"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={roles[index]}
          initial={reduceMotion ? false : { y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduceMotion ? undefined : { y: "-100%", opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="m-0 p-0 font-black uppercase leading-tight text-[#ED0712] tracking-wider text-[clamp(1.05rem,4vw,2.25rem)] font-mono drop-shadow-sm truncate"
          style={{ fontFamily: 'Impact, "Arial Narrow", monospace' }}
        >
          {roles[index]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

export default function RoleRotator() {
  return <AnimatedRole />;
}
