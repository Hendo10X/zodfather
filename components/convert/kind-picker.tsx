"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { cn } from "@/lib/utils"
import type { SchemaKind } from "@/lib/schema/types"

const KIND_LABELS: Record<SchemaKind, string> = {
  string: "string",
  number: "number",
  boolean: "boolean",
  null: "null",
  unknown: "unknown",
  object: "object",
  array: "array",
}

const SELECTABLE_KINDS: SchemaKind[] = [
  "string",
  "number",
  "boolean",
  "null",
  "object",
  "array",
]

/**
 * Inline kind selector. Renders the current kind as a tiny pill; clicking it
 * opens a popover with the full list. Used in Build mode to let users change
 * a field's type without leaving the row.
 */
export function KindPicker({
  value,
  onChange,
}: {
  value: SchemaKind
  onChange: (next: SchemaKind) => void
}) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onPointerDown(e: PointerEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    window.addEventListener("pointerdown", onPointerDown)
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <div ref={wrapRef} className="relative inline-flex">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex items-center rounded-sm px-1.5 py-0.5 font-mono text-[10px] transition-colors",
          "border border-transparent text-muted-foreground hover:border-border hover:bg-muted/40 hover:text-foreground",
          open && "border-border bg-muted/50 text-foreground"
        )}
      >
        {KIND_LABELS[value]}
      </button>

      <AnimatePresence>
        {open ? (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className="absolute left-0 top-full z-40 mt-1 min-w-28 overflow-hidden rounded-md border border-border bg-popover py-1 shadow-md"
          >
            {SELECTABLE_KINDS.map((kind) => (
              <li key={kind}>
                <button
                  type="button"
                  role="option"
                  aria-selected={kind === value}
                  onClick={() => {
                    onChange(kind)
                    setOpen(false)
                  }}
                  className={cn(
                    "flex w-full items-center justify-between px-2.5 py-1 text-left font-mono text-[11px] transition-colors",
                    kind === value
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <span>{KIND_LABELS[kind]}</span>
                </button>
              </li>
            ))}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
