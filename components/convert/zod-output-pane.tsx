"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { AnimatePresence, motion } from "motion/react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons"
import { getHighlighter } from "@/lib/shiki"
import { cn } from "@/lib/utils"
import { PaneHeader } from "./json-input-pane"

export function ZodOutputPane({ code }: { code: string }) {
  const html = useShikiHtml(code)
  const [copied, setCopied] = useState(false)

  async function copy() {
    if (!code) return
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // ignored — clipboard may be unavailable
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PaneHeader label="Zod schema">
        <button
          type="button"
          onClick={copy}
          disabled={!code}
          className={cn(
            "inline-flex items-center gap-1 rounded-md border border-border/60 px-2 py-1 font-mono text-[10px] transition-colors",
            "text-muted-foreground hover:border-foreground/40 hover:text-foreground",
            "disabled:cursor-not-allowed disabled:opacity-50"
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            {copied ? (
              <motion.span
                key="ok"
                initial={{ opacity: 0, y: -2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 2 }}
                transition={{ duration: 0.15 }}
                className="inline-flex items-center gap-1"
              >
                <HugeiconsIcon icon={Tick02Icon} size={11} /> copied
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                initial={{ opacity: 0, y: -2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 2 }}
                transition={{ duration: 0.15 }}
                className="inline-flex items-center gap-1"
              >
                <HugeiconsIcon icon={Copy01Icon} size={11} /> copy
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </PaneHeader>

      <div className="relative flex-1 min-h-0 overflow-auto">
        {html ? (
          <div
            className="zod-shiki min-w-0 p-5 font-mono text-[12.5px] leading-relaxed [&_pre]:bg-transparent! [&_pre]:m-0! [&_pre]:p-0! [&_code]:bg-transparent!"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <pre className="p-5 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap text-muted-foreground">
            {code || "// Schema will appear here."}
          </pre>
        )}
      </div>
    </div>
  )
}

function useShikiHtml(code: string) {
  const [html, setHtml] = useState<string>("")
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    if (!code) {
      setHtml("")
      return
    }
    let cancelled = false
    getHighlighter().then((hl) => {
      if (cancelled) return
      const theme = resolvedTheme === "dark" ? "github-dark" : "github-light"
      const out = hl.codeToHtml(code, { lang: "typescript", theme })
      setHtml(out)
    })
    return () => {
      cancelled = true
    }
  }, [code, resolvedTheme])

  return html
}
