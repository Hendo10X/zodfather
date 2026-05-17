"use client"

import { useMemo } from "react"
import { motion } from "motion/react"
import { tidyTreeLayout, walkTidy, type LayoutNode } from "@/lib/schema/views/layout"
import type { SchemaNode } from "@/lib/schema/types"

const NODE_W = 132
const NODE_H = 44
const COL_GAP = 18
const ROW_GAP = 40
const PADDING = 32

/**
 * Top-down "org chart" view of the schema. Each node is a small card with
 * its label and type; orthogonal SVG connectors link parents to children.
 */
export function HierarchyView({ root }: { root: SchemaNode }) {
  const layout = useMemo(() => tidyTreeLayout(root), [root])

  const { nodes, maxX, maxDepth } = useMemo(() => {
    const collected: LayoutNode[] = []
    let mx = 0
    let md = 0
    walkTidy(layout, (n) => {
      collected.push(n)
      if (n.x > mx) mx = n.x
      if (n.depth > md) md = n.depth
    })
    return { nodes: collected, maxX: mx, maxDepth: md }
  }, [layout])

  const colPitch = NODE_W + COL_GAP
  const rowPitch = NODE_H + ROW_GAP

  const width = Math.max(NODE_W, (maxX + 1) * colPitch) + PADDING * 2
  const height = (maxDepth + 1) * rowPitch + PADDING * 2

  function pos(n: LayoutNode) {
    return {
      cx: PADDING + n.x * colPitch + NODE_W / 2,
      cy: PADDING + n.depth * rowPitch + NODE_H / 2,
    }
  }

  return (
    <div className="min-h-0 overflow-auto">
      <div
        className="relative"
        style={{ width, height, minWidth: "100%" }}
      >
        <svg
          className="absolute inset-0 pointer-events-none"
          width={width}
          height={height}
        >
          {nodes.map((n) => {
            if (!n.parent) return null
            const child = pos(n)
            const parent = pos(n.parent)
            const childTop = child.cy - NODE_H / 2
            const parentBottom = parent.cy + NODE_H / 2
            const midY = (parentBottom + childTop) / 2
            const d = `M ${parent.cx} ${parentBottom} V ${midY} H ${child.cx} V ${childTop}`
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
                  delay: 0.05 * n.depth,
                  ease: [0.16, 1, 0.3, 1],
                }}
              />
            )
          })}
        </svg>

        {nodes.map((n) => {
          const p = pos(n)
          return (
            <motion.div
              key={n.node.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: 0.04 * n.depth,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="absolute flex flex-col items-center justify-center rounded-md border border-border/70 bg-card/50 px-3 text-center"
              style={{
                left: p.cx - NODE_W / 2,
                top: p.cy - NODE_H / 2,
                width: NODE_W,
                height: NODE_H,
              }}
            >
              <span className="max-w-full truncate font-mono text-[11px] text-foreground">
                {n.node.key || (n.parent ? "(items)" : "root")}
              </span>
              <span className="font-mono text-[9.5px] text-muted-foreground">
                {n.node.kind}
                {n.node.optional ? " · opt" : ""}
                {n.node.nullable ? " · null" : ""}
              </span>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
