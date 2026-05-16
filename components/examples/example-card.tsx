"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { motion } from "motion/react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import { getHighlighter } from "@/lib/shiki"
import { generateZodCode } from "@/lib/schema/generate"
import { inferSchema, resetIdCounter } from "@/lib/schema/infer"
import type { Example } from "@/lib/examples"

type Props = { example: Example; index: number }

export function ExampleCard({ example, index }: Props) {
  const { resolvedTheme } = useTheme()
  const [html, setHtml] = useState<string>("")

  useEffect(() => {
    let cancelled = false
    try {
      resetIdCounter()
      const root = inferSchema(JSON.parse(example.json))
      const code = generateZodCode(root, example.name)
      getHighlighter().then((hl) => {
        if (cancelled) return
        const theme = resolvedTheme === "dark" ? "github-dark" : "github-light"
        setHtml(hl.codeToHtml(code, { lang: "typescript", theme }))
      })
    } catch {
      // Example JSON is curated and valid — silently ignore.
    }
    return () => {
      cancelled = true
    }
  }, [example, resolvedTheme])

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        delay: index * 0.06,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group flex flex-col overflow-hidden rounded-lg border border-border/60 bg-card/40"
    >
      <div className="flex items-start justify-between gap-4 border-b border-border/60 px-5 py-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium tracking-tight text-foreground">
              {example.title}
            </h3>
            <span className="rounded-full bg-muted px-1.5 py-px font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
              {example.category}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {example.description}
          </p>
        </div>
        <Link
          href={{ pathname: "/convert", query: { example: example.slug } }}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border/60 px-2 py-1 font-mono text-[10px] text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
        >
          try this
          <HugeiconsIcon
            icon={ArrowUpRight01Icon}
            size={11}
            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </Link>
      </div>

      <div className="relative max-h-72 overflow-hidden">
        {html ? (
          <div
            className="zod-shiki px-5 py-4 font-mono text-[11.5px] leading-relaxed [&_pre]:bg-transparent! [&_pre]:m-0! [&_pre]:p-0! [&_code]:bg-transparent!"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <div className="h-40" />
        )}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-background to-transparent"
        />
      </div>
    </motion.article>
  )
}
