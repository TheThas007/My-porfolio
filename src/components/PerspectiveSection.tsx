"use client";

import React from "react";

interface PerspectiveSectionProps {
  id?: string;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export default function PerspectiveSection({
  id,
  children,
  className = "",
}: PerspectiveSectionProps) {
  return (
    <div
      id={id}
      className={`perspective-section-wrapper ${className}`}
      style={{
        perspective: "none",
        transformStyle: "flat",
      }}
    >
      {children}
    </div>
  );
}
