"use client"

import { cn } from "@/lib/utils"

type Side = "top" | "bottom"

/**
 * Stacked progressive blur. Each layer adds slightly more backdrop blur and is
 * masked with a vertical gradient so the effect fades smoothly toward the
 * content. Aria-hidden because it's purely decorative.
 *
 * Use case here: floating headers/footers over scrolling code panes.
 */
export function ProgressiveBlur({
  side = "top",
  height = 96,
  className,
  layers = 6,
}: {
  side?: Side
  height?: number
  className?: string
  layers?: number
}) {
  const layerNodes = Array.from({ length: layers }).map((_, i) => {
    const t = (i + 1) / layers // 0..1
    const blur = (t * 12).toFixed(2)
    // Each successive layer is masked to a narrower stripe nearest the edge.
    const stopStart = side === "top" ? 100 - t * 100 : t * 100
    const stopEnd = side === "top" ? 100 - (t - 1 / layers) * 100 : (t - 1 / layers) * 100
    const dir = side === "top" ? "to top" : "to bottom"
    const mask = `linear-gradient(${dir}, transparent ${Math.min(stopStart, stopEnd)}%, black ${Math.max(stopStart, stopEnd)}%)`
    return (
      <div
        key={i}
        aria-hidden
        className="absolute inset-0"
        style={{
          backdropFilter: `blur(${blur}px)`,
          WebkitBackdropFilter: `blur(${blur}px)`,
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      />
    )
  })

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-x-0 z-20",
        side === "top" ? "top-0" : "bottom-0",
        className
      )}
      style={{ height }}
    >
      {layerNodes}
    </div>
  )
}
