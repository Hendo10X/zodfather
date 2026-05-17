"use client"

import { useMemo } from "react"
import { motion } from "motion/react"
import { flattenSchema, type FlatRow } from "@/lib/schema/views/flatten"
import { cn } from "@/lib/utils"
import type { SchemaNode } from "@/lib/schema/types"

export function TableView({ root }: { root: SchemaNode }) {
  const rows = useMemo(() => flattenSchema(root), [root])

  return (
    <div className="min-h-0 overflow-auto">
      <table className="w-full border-collapse text-xs">
        <thead className="sticky top-0 z-10 bg-background">
          <tr className="border-b border-border/60 text-[10px] tracking-[0.14em] uppercase text-muted-foreground">
            <Th>path</Th>
            <Th>type</Th>
            <Th>modifiers</Th>
            <Th>refinements</Th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <motion.tr
              key={row.id}
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: Math.min(i * 0.01, 0.2) }}
              className="border-b border-border/40 hover:bg-muted/40"
            >
              <Td>
                <span className="font-mono text-[11.5px] text-foreground">
                  {row.path}
                </span>
              </Td>
              <Td>
                <span className="font-mono text-[10.5px] text-muted-foreground">
                  {row.kind}
                </span>
              </Td>
              <Td>
                <div className="flex flex-wrap gap-1">
                  {row.optional ? <Tag>optional</Tag> : null}
                  {row.nullable ? <Tag>nullable</Tag> : null}
                  {!row.optional && !row.nullable ? (
                    <span className="text-muted-foreground/60">—</span>
                  ) : null}
                </div>
              </Td>
              <Td>
                {row.refinements.length === 0 ? (
                  <span className="text-muted-foreground/60">—</span>
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {row.refinements.map((r) => (
                      <Pill key={`${row.id}-${r.kind}`}>
                        .{r.kind}
                        {"value" in r ? `(${r.value})` : "()"}
                      </Pill>
                    ))}
                  </div>
                )}
              </Td>
            </motion.tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 ? <EmptyHint /> : null}
    </div>
  )
}

function EmptyHint() {
  return (
    <div className="p-6 text-center text-xs text-muted-foreground">
      Nothing to show yet.
    </div>
  )
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-4 py-2 text-left font-normal">{children}</th>
}

function Td({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return <td className={cn("px-4 py-2.5 align-top", className)}>{children}</td>
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-muted px-1.5 py-px font-mono text-[9px] text-muted-foreground">
      {children}
    </span>
  )
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-foreground/80 bg-foreground px-2 py-0.5 font-mono text-[9px] text-background">
      {children}
    </span>
  )
}

export type { FlatRow }
