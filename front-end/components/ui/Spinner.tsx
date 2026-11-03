"use client";

import React from "react";

type SpinnerSize = "sm" | "md" | "lg" | "xl";

interface SpinnerProps {
  size?: SpinnerSize;
  color?: string;
  trackColor?: string;
  thickness?: number;
  speed?: number;
  className?: string;
  style?: React.CSSProperties;
}

const sizes: Record<SpinnerSize, number> = { sm: 20, md: 32, lg: 48, xl: 64 };

export default function Spinner({
  size = "md",
  color = "#6366f1",
  trackColor = "rgba(99,102,241,0.15)",
  thickness = 3,
  speed = 0.8,
  className,
  style,
}: SpinnerProps) {
  const px = sizes[size];
  const r = (px - thickness * 2) / 2;
  const circ = 2 * Math.PI * r;

  return (
    <svg
      className={className}
      width={px}
      height={px}
      viewBox={`0 0 ${px} ${px}`}
      style={{ animation: `spin ${speed}s linear infinite`, ...style }}
    >
      <circle
        cx={px / 2}
        cy={px / 2}
        r={r}
        fill="none"
        stroke={trackColor}
        strokeWidth={thickness}
      />
      <circle
        cx={px / 2}
        cy={px / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={thickness}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={circ * 0.75}
      />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </svg>
  );
}
