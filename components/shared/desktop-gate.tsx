"use client"

import { motion } from "motion/react"
import { HugeiconsIcon } from "@hugeicons/react"
import { LaptopIcon } from "@hugeicons/core-free-icons"
import { Logo } from "@/components/shared/logo"

/**
 * Full-screen gate shown on every route when the viewport is narrower than
 * `xl` (1280px). Empty top bar so the focus is entirely on the centered
 * laptop badge, Zodfather mark, and the bold "Open on desktop." headline.
 */
export function DesktopGate() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <header aria-hidden className="h-12 shrink-0" />

      <div className="flex flex-1 items-center justify-center px-8">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex max-w-sm flex-col items-center gap-4 text-center text-sm leading-relaxed"
        >
          <div className="inline-flex size-10 items-center justify-center rounded-lg border border-border/70 bg-muted/40 text-foreground">
            <HugeiconsIcon icon={LaptopIcon} size={18} />
          </div>

          <Logo asLink={false} className="text-base" />

          <h1 className="text-base font-bold tracking-tight text-foreground">
            Open on desktop.
          </h1>

          <p className="text-muted-foreground">
            Zodfather is a dense schema editor — JSON, a clickable schema tree,
            and a live Zod output. It needs the room. Open this page on a
            wider screen to keep going.
          </p>
        </motion.div>
      </div>
    </div>
  )
}
