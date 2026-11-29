"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

// Restrained Apple-style cubic-bezier ease for polished, natural UI reveals
const APPLE_EASE = [0.25, 0.1, 0.25, 1];

// Statically cache motion components by tag name so component identities remain 100% stable across renders.
const motionComponentMap: Record<string, any> = {
  div: motion.div,
  section: motion.section,
  article: motion.article,
  header: motion.header,
  footer: motion.footer,
  main: motion.main,
  nav: motion.nav,
  span: motion.span,
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  h4: motion.h4,
  p: motion.p,
  ul: motion.ul,
  li: motion.li,
  button: motion.button,
};

function getMotionComponent(as: any) {
  if (typeof as !== "string") {
    return as;
  }
  if (!motionComponentMap[as]) {
    motionComponentMap[as] = motion.create(as as any);
  }
  return motionComponentMap[as];
}

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: "fadeUp" | "fadeIn" | "scaleUp" | "slideLeft" | "slideRight";
  delay?: number;
  duration?: number;
  className?: string;
  viewportAmount?: number;
  once?: boolean;
  as?: keyof HTMLElementTagNameMap | any;
}

export default function ScrollReveal({
  children,
  variant = "fadeUp",
  delay = 0,
  duration = 0.55,
  className = "",
  viewportAmount = 0.15,
  once = true,
  as = "div",
}: ScrollRevealProps) {
  const reducedMotion = useReducedMotion();
  const Component = getMotionComponent(as);

  // Subtle, restrained movement inspired by Apple product pages (small vertical shift, no exaggerated blur/bounce)
  const variants = {
    fadeUp: {
      hidden: { opacity: 0, y: reducedMotion ? 0 : 20 },
      visible: { opacity: 1, y: 0 },
    },
    fadeIn: {
      hidden: { opacity: 0 },
      visible: { opacity: 1 },
    },
    scaleUp: {
      hidden: { opacity: 0, scale: reducedMotion ? 1 : 0.98 },
      visible: { opacity: 1, scale: 1 },
    },
    slideLeft: {
      hidden: { opacity: 0, x: reducedMotion ? 0 : 20 },
      visible: { opacity: 1, x: 0 },
    },
    slideRight: {
      hidden: { opacity: 0, x: reducedMotion ? 0 : -20 },
      visible: { opacity: 1, x: 0 },
    },
  };

  return (
    <Component
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount: viewportAmount }}
      variants={variants[variant] || variants.fadeUp}
      transition={{ duration: reducedMotion ? 0.01 : duration, delay, ease: APPLE_EASE }}
    >
      {children}
    </Component>
  );
}

interface StaggerContainerProps {
  children: React.ReactNode;
  className?: string;
  staggerChildren?: number;
  delayChildren?: number;
  viewportAmount?: number;
  as?: keyof HTMLElementTagNameMap | any;
}

export function StaggerContainer({
  children,
  className = "",
  staggerChildren = 0.06,
  delayChildren = 0.02,
  viewportAmount = 0.12,
  as = "div",
}: StaggerContainerProps) {
  const reducedMotion = useReducedMotion();
  const Component = getMotionComponent(as);

  return (
    <Component
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: viewportAmount }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: reducedMotion ? 0 : staggerChildren,
            delayChildren: reducedMotion ? 0 : delayChildren,
          },
        },
      }}
    >
      {children}
    </Component>
  );
}

interface StaggerItemProps {
  children: React.ReactNode;
  className?: string;
  as?: keyof HTMLElementTagNameMap | any;
}

export function StaggerItem({
  children,
  className = "",
  as = "div",
}: StaggerItemProps) {
  const Component = getMotionComponent(as);

  return (
    <Component
      className={className}
      variants={{
        hidden: { opacity: 0, y: 12, scale: 0.99 },
        visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: APPLE_EASE } },
      }}
    >
      {children}
    </Component>
  );
}
