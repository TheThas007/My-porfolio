"use client";

import { useEffect, useState } from "react";

const ROLES = [
  "Software Developer",
  "Arduino & IoT Developer",
  "Web & App Developer",
  "Ethical Hacking Enthusiast",
];

export function TypingRoles() {
  const [roleIdx, setRoleIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = ROLES[roleIdx];
    const delay = deleting ? 42 : charIdx === current.length ? 1500 : 78;

    const timer = window.setTimeout(() => {
      if (!deleting && charIdx < current.length) {
        setCharIdx((c) => c + 1);
      } else if (!deleting && charIdx === current.length) {
        setDeleting(true);
      } else if (deleting && charIdx > 0) {
        setCharIdx((c) => c - 1);
      } else {
        setDeleting(false);
        setRoleIdx((i) => (i + 1) % ROLES.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [charIdx, deleting, roleIdx]);

  return (
    <div className="flex min-h-8 items-center font-mono text-lg font-semibold text-[#00f3ff] sm:text-xl">
      <span>{ROLES[roleIdx].slice(0, charIdx)}</span>
      <span className="ml-0.5 animate-pulse text-[#b026ff]" aria-hidden="true">
        |
      </span>
    </div>
  );
}
