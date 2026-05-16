"use client"

import { useId, useRef } from "react"
import { AnimatePresence, motion } from "motion/react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert02Icon, FolderUploadIcon } from "@hugeicons/core-free-icons"
import { cn } from "@/lib/utils"
import type { ParseState } from "@/hooks/use-schema-state"

type Props = {
  value: string
  onChange: (next: string) => void
  parse: ParseState
}

export function JsonInputPane({ value, onChange, parse }: Props) {
  const id = useId()
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      onChange(text)
    } finally {
      // Reset so re-importing the same file fires the change event.
      e.target.value = ""
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PaneHeader label="JSON" htmlFor={id}>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <HugeiconsIcon icon={FolderUploadIcon} size={11} />
          import file
        </button>
        <StatusBadge parse={parse} />
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={onFileChange}
        />
      </PaneHeader>

      <div className="relative flex-1 min-h-0">
        <textarea
          id={id}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onDragOver={(e) => {
            e.preventDefault()
            e.dataTransfer.dropEffect = "copy"
          }}
          onDrop={async (e) => {
            const file = e.dataTransfer.files?.[0]
            if (!file) return
            e.preventDefault()
            const text = await file.text()
            onChange(text)
          }}
          className={cn(
            "absolute inset-0 h-full w-full resize-none bg-transparent p-5 font-mono text-[12.5px] leading-relaxed",
            "text-foreground placeholder:text-muted-foreground/60",
            "outline-none ring-0 focus:outline-none focus:ring-0",
            "selection:bg-foreground/15"
          )}
          placeholder='{ "hello": "world" }'
        />

        <AnimatePresence>
          {parse.status === "error" && (
            <motion.div
              key="err"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.18 }}
              className="pointer-events-none absolute inset-x-4 bottom-4 z-10"
            >
              <div className="pointer-events-auto flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-[11px] text-destructive">
                <HugeiconsIcon
                  icon={Alert02Icon}
                  size={13}
                  className="mt-0.5 shrink-0"
                />
                <span className="font-mono leading-snug">{parse.message}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function StatusBadge({ parse }: { parse: ParseState }) {
  if (parse.status === "empty") {
    return <span className="text-[10px] text-muted-foreground">empty</span>
  }
  if (parse.status === "error") {
    return (
      <span className="flex items-center gap-1 text-[10px] text-destructive">
        <span className="size-1.5 rounded-full bg-destructive" />
        invalid
      </span>
    )
  }
  return (
    <span className="flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400">
      <span className="size-1.5 rounded-full bg-emerald-500" />
      parsed
    </span>
  )
}

export function PaneHeader({
  label,
  children,
  htmlFor,
}: {
  label: string
  children?: React.ReactNode
  htmlFor?: string
}) {
  const Tag = htmlFor ? "label" : "div"
  return (
    <Tag
      {...(htmlFor ? { htmlFor } : {})}
      className="flex h-9 shrink-0 items-center justify-between gap-3 border-b border-border/60 px-4 text-[10px] tracking-[0.14em] uppercase text-muted-foreground"
    >
      <span>{label}</span>
      {children ? <div className="flex items-center gap-3">{children}</div> : null}
    </Tag>
  )
}
