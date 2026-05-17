"use client"

import { motion } from "motion/react"
import { cn } from "@/lib/utils"

export type ViewMode =
  | "tree"
  | "hierarchy"
  | "mindmap"
  | "table"
  | "jsonSchema"
  | "typescript"

export const VIEW_LABELS: Record<ViewMode, string> = {
  tree: "tree",
  hierarchy: "hierarchy",
  mindmap: "mind map",
  table: "table",
  jsonSchema: "json schema",
  typescript: "typescript",
}

const ORDER: ViewMode[] = [
  "tree",
  "hierarchy",
  "mindmap",
  "table",
  "jsonSchema",
  "typescript",
]

export function ViewModeTabs({
  value,
  onChange,
}: {
  value: ViewMode
  onChange: (next: ViewMode) => void
}) {
  return (
    <div
      role="tablist"
      aria-label="Schema view"
      className="flex items-center gap-px overflow-x-auto"
    >
      {ORDER.map((mode) => {
        const active = value === mode
        return (
          <button
            key={mode}
            role="tab"
            aria-selected={active}
            type="button"
            onClick={() => onChange(mode)}
            className={cn(
              "relative shrink-0 px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] uppercase transition-colors",
              active
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <span className="relative z-10">{VIEW_LABELS[mode]}</span>
            {active ? (
              <motion.span
                layoutId="view-tab-underline"
                transition={{
                  type: "spring",
                  stiffness: 600,
                  damping: 40,
                }}
                className="absolute inset-x-2 bottom-0 h-px bg-foreground"
              />
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
