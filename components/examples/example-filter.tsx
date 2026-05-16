"use client"

import { motion } from "motion/react"
import { cn } from "@/lib/utils"

type Props = {
  categories: string[]
  active: string
  onChange: (next: string) => void
}

export function ExampleFilter({ categories, active, onChange }: Props) {
  const all = ["All", ...categories]
  return (
    <div className="flex flex-wrap items-center gap-2">
      {all.map((cat) => {
        const isActive = active === cat
        return (
          <motion.button
            key={cat}
            type="button"
            onClick={() => onChange(cat)}
            whileTap={{ scale: 0.96 }}
            className={cn(
              "rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors",
              isActive
                ? "border-foreground/80 bg-foreground text-background"
                : "border-border/70 text-muted-foreground hover:border-foreground/40 hover:text-foreground"
            )}
          >
            {cat.toLowerCase()}
          </motion.button>
        )
      })}
    </div>
  )
}
