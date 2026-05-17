"use client"

import { useMemo } from "react"
import { motion } from "motion/react"
import {
  radialLayout,
  walkRadial,
  type RadialNode,
} from "@/lib/schema/views/layout"
import type { SchemaNode } from "@/lib/schema/types"

const RING_PITCH = 110
const PADDING = 80

/**
 * Mind-map (radial) view. Root sits at the center, each level is a
 * concentric ring, subtrees take an angular slice proportional to their
 * leaf count. Edges are smooth quadratic curves.
 */
export function MindMapView({ root }: { root: SchemaNode }) {
  const radial = useMemo(() => radialLayout(root), [root])

  const { nodes, maxRing } = useMemo(() => {
    const collected: RadialNode[] = []
    let mr = 0
    walkRadial(radial, (n) => {
      collected.push(n)
      if (n.ring > mr) mr = n.ring
    })
    return { nodes: collected, maxRing: mr }
  }, [radial])

  const radius = (maxRing + 0.5) * RING_PITCH + PADDING
  const size = radius * 2

  function pos(n: RadialNode) {
    if (n.ring === 0) return { x: radius, y: radius }
    const r = n.ring * RING_PITCH
    return {
      x: radius + Math.cos(n.angle) * r,
      y: radius + Math.sin(n.angle) * r,
    }
  }

  return (
    <div className="flex min-h-0 items-center justify-center overflow-auto">
      <div
        className="relative shrink-0"
        style={{ width: size, height: size }}
      >
        <svg
          className="absolute inset-0 pointer-events-none"
          width={size}
          height={size}
        >
          {Array.from({ length: maxRing }).map((_, i) => (
            <circle
              key={i}
              cx={radius}
              cy={radius}
              r={(i + 1) * RING_PITCH}
              fill="none"
              stroke="currentColor"
              strokeDasharray="2 4"
              strokeWidth={0.5}
              className="text-border/70"
            />
          ))}

          {nodes.map((n) => {
            if (!n.parent) return null
            const a = pos(n.parent)
            const b = pos(n)
            const mx = (a.x + b.x) / 2
            const my = (a.y + b.y) / 2
            const offset = (b.x - a.x) * 0.08
            const cx = mx - (b.y - a.y) * 0.06
            const cy = my + offset
            const d = `M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`
            return (
              <motion.path
                key={`edge-${n.node.id}`}
                d={d}
                fill="none"
                stroke="currentColor"
                strokeWidth={1}
                className="text-border"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                  duration: 0.5,
                  delay: 0.06 * n.ring,
                  ease: [0.16, 1, 0.3, 1],
                }}
              />
            )
          })}
        </svg>

        {nodes.map((n) => {
          const p = pos(n)
          const isRoot = n.ring === 0
          const label = isRoot
            ? "root"
            : n.parent && n.node === n.parent.children[0]?.node && n.node.key === ""
              ? "(items)"
              : n.node.key || "(items)"
          return (
            <motion.div
              key={n.node.id}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: 0.35,
                delay: 0.05 * n.ring,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: p.x, top: p.y }}
            >
              <div
                className={
                  isRoot
                    ? "inline-flex items-center gap-2 rounded-full border border-foreground/80 bg-foreground px-3 py-1.5 font-mono text-[10.5px] text-background shadow-sm"
                    : "inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/80 px-2.5 py-1 font-mono text-[10.5px] text-foreground backdrop-blur-sm"
                }
              >
                <span className="max-w-32 truncate">{label}</span>
                <span
                  className={
                    isRoot
                      ? "text-background/70"
                      : "text-muted-foreground"
                  }
                >
                  {n.node.kind}
                </span>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
