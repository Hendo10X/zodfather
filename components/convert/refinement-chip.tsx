"use client"

import { useState } from "react"
import { motion } from "motion/react"
import { cn } from "@/lib/utils"

type Props = {
  label: string
  active: boolean
  onToggle: () => void
  value?: number
  onValueChange?: (value: number) => void
  needsValue?: boolean
}

export function RefinementChip({
  label,
  active,
  onToggle,
  value,
  onValueChange,
  needsValue,
}: Props) {
  const [draft, setDraft] = useState<string>(value?.toString() ?? "")

  return (
    <motion.button
      type="button"
      onClick={onToggle}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={cn(
        "group inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] transition-colors",
        active
          ? "border-foreground/80 bg-foreground text-background"
          : "border-border/70 text-muted-foreground hover:border-foreground/40 hover:text-foreground"
      )}
    >
      <span>.{label}()</span>
      {active && needsValue && onValueChange ? (
        <span
          className="ml-0.5 inline-flex items-center"
          onClick={(e) => e.stopPropagation()}
        >
          <input
            type="number"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={() => {
              const n = Number(draft)
              if (Number.isFinite(n)) onValueChange(n)
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                ;(e.target as HTMLInputElement).blur()
              }
            }}
            className="w-7 bg-transparent text-center font-mono text-[10px] text-background outline-none"
          />
        </span>
      ) : null}
    </motion.button>
  )
}
