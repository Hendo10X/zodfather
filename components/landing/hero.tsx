"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import { Logo } from "@/components/shared/logo"

const fadeUp = {
  hidden: { opacity: 0, y: 6 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.08,
      duration: 0.5,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  }),
}

export function Hero() {
  return (
    <section className="flex min-h-svh items-center justify-center px-6 py-24 sm:px-12">
      <div className="flex w-full max-w-md flex-col items-center gap-4 text-center text-sm leading-relaxed">
        <motion.div initial="hidden" animate="show" custom={0} variants={fadeUp}>
          <Logo asLink={false} className="text-base" />
        </motion.div>

        <motion.p
          className="text-muted-foreground"
          initial="hidden"
          animate="show"
          custom={1}
          variants={fadeUp}
        >
          Paste raw JSON. Visually click your validation rules. Instantly export
          bulletproof TypeScript Zod schemas. No syntax typing required.
        </motion.p>

        <motion.div
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-2 text-xs text-muted-foreground"
          initial="hidden"
          animate="show"
          custom={2}
          variants={fadeUp}
        >
          <Link
            href="/convert"
            className="group inline-flex items-center gap-1 text-foreground transition-opacity hover:opacity-70"
          >
            convert now
          </Link>
          <Link
            href={{ pathname: "/convert", query: { mode: "build" } }}
            className="group inline-flex items-center gap-1 transition-colors hover:text-foreground"
          >
            build your schema
          </Link>
          <Link
            href="/examples"
            className="group inline-flex items-center gap-1 transition-colors hover:text-foreground"
          >
            see some examples
            <HugeiconsIcon
              icon={ArrowUpRight01Icon}
              size={12}
              className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
