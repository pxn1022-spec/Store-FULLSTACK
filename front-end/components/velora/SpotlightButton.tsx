"use client"
import React, { useRef, useState } from "react"
interface Props {
  children: React.ReactNode
  onClick?: () => void
  className?: string
  style?: React.CSSProperties
}
export default function SpotlightButton({
  children,
  onClick,
  className,
  style,
}: Props) {
  const ref = useRef<HTMLButtonElement>(null)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [hovered, setHovered] = useState(false)
  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!ref.current) return
    const r = ref.current.getBoundingClientRect()
    setPos({ x: e.clientX - r.left, y: e.clientY - r.top })
  }
  return (
    <button
      ref={ref}
      onClick={onClick}
      className={className}
      onMouseMove={handleMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        overflow: "hidden",
        padding: "11px 28px",
        borderRadius: 12,
        border: "1px solid rgba(255,255,255,0.12)",
        background: "#0f172a",
        color: "#e2e8f0",
        fontSize: 14,
        fontWeight: 600,
        cursor: "pointer",
        transition: "border-color 0.2s",
        ...style,
      }}
    >
      {hovered && (
        <span
          style={{
            position: "absolute",
            width: 200,
            height: 200,
            borderRadius: "50%",
            background:
              "radial-gradient(circle,rgba(99,102,241,0.3) 0%,transparent 70%)",
            transform: "translate(-50%,-50%)",
            pointerEvents: "none",
            left: pos.x,
            top: pos.y,
          }}
        />
      )}
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </button>
  )
}
