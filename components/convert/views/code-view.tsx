"use client"

import { useEffect, useState } from "react"
import { getHighlighter } from "@/lib/shiki"

type Props = {
  code: string
  /** Shiki language id. */
  lang: "json" | "typescript"
}

/**
 * Read-only Shiki-highlighted code block, fills the available height and
 * scrolls internally. Used for the JSON Schema and TypeScript view modes.
 */
export function CodeView({ code, lang }: Props) {
  const [html, setHtml] = useState("")

  useEffect(() => {
    let cancelled = false
    if (!code) {
      setHtml("")
      return
    }
    getHighlighter().then((hl) => {
      if (cancelled) return
      setHtml(hl.codeToHtml(code, { lang, theme: "github-light" }))
    })
    return () => {
      cancelled = true
    }
  }, [code, lang])

  return (
    <div className="min-h-0 overflow-auto">
      {html ? (
        <div
          className="zod-shiki min-w-0 p-5 font-mono text-[12.5px] leading-relaxed [&_pre]:bg-transparent! [&_pre]:m-0! [&_pre]:p-0! [&_code]:bg-transparent!"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <pre className="p-5 font-mono text-[12.5px] leading-relaxed text-muted-foreground">
          {code || "// Nothing to show yet."}
        </pre>
      )}
    </div>
  )
}
