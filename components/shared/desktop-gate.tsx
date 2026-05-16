"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowLeft01Icon,
  LaptopIcon,
} from "@hugeicons/core-free-icons"
import { Logo } from "@/components/shared/logo"

/**
 * Full-screen gate shown when the viewport is narrower than `xl` (1280px).
 * The converter is a dense three-pane layout that genuinely needs the room.
 * Rendered as a sibling of the editor and switched on/off in JS so only one
 * lives in the DOM at a time — no flashes, no double mounting.
 */
export function DesktopGate() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <header className="flex h-12 items-center justify-between border-b border-border/60 px-6">
        <Logo />
        <Link
          href="/"
          className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={11} />
          back
        </Link>
      </header>

      <div className="flex flex-1 items-center justify-center px-8">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex max-w-sm flex-col gap-5 text-sm leading-relaxed"
        >
          <div className="inline-flex size-10 items-center justify-center rounded-lg border border-border/70 bg-muted/40 text-foreground">
            <HugeiconsIcon icon={LaptopIcon} size={18} />
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="text-base font-medium tracking-tight">
              Open on desktop.
            </h1>
            <p className="text-muted-foreground">
              Zodfather is a dense three-pane editor — JSON, a clickable schema
              tree, and a live Zod output. It needs the room. Open this page on
              a wider screen to keep going.
            </p>
          </div>

          <div className="flex items-center gap-4 pt-2 text-xs text-muted-foreground">
            <Link
              href="/"
              className="text-foreground transition-opacity hover:opacity-70"
            >
              back to home
            </Link>
            <Link
              href="/examples"
              className="transition-colors hover:text-foreground"
            >
              browse examples
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
