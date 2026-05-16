"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { motion } from "motion/react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons"
import { Logo } from "@/components/shared/logo"
import { ProgressiveBlur } from "@/components/shared/progressive-blur"
import { ExampleCard } from "@/components/examples/example-card"
import { ExampleFilter } from "@/components/examples/example-filter"
import { EXAMPLES, EXAMPLE_CATEGORIES } from "@/lib/examples"

export default function ExamplesPage() {
  const [category, setCategory] = useState<string>("All")
  const visible = useMemo(() => {
    if (category === "All") return EXAMPLES
    return EXAMPLES.filter((e) => e.category === category)
  }, [category])

  return (
    <main className="relative min-h-svh">
      <ProgressiveBlur side="top" height={80} />

      <header className="sticky top-0 z-30 flex h-12 items-center justify-between px-6 sm:px-12">
        <Logo />
        <Link
          href="/"
          className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={11} />
          back
        </Link>
      </header>

      <section className="mx-auto max-w-5xl px-6 pt-10 pb-20 sm:px-12">
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-md"
        >
          <h1 className="text-xl font-medium tracking-tight">Examples.</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Real-world JSON payloads — auth, payments, social, AI — and the Zod
            schemas Zodfather generates for them. Click{" "}
            <span className="text-foreground">try this</span> to load one into
            the converter.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8"
        >
          <ExampleFilter
            categories={EXAMPLE_CATEGORIES}
            active={category}
            onChange={setCategory}
          />
        </motion.div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          {visible.map((ex, i) => (
            <ExampleCard key={ex.slug} example={ex} index={i} />
          ))}
        </div>
      </section>
    </main>
  )
}
