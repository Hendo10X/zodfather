"use client"

import type { SchemaNode } from "@/lib/schema/types"
import type { ParseState } from "@/hooks/use-schema-state"
import { PaneHeader } from "./json-input-pane"
import { SchemaNodeRow, type SchemaRowHandlers } from "./schema-node-row"

type Props = {
  parse: ParseState
  editable: boolean
  handlers: SchemaRowHandlers
}

export function SchemaTreePane({ parse, editable, handlers }: Props) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <PaneHeader label={editable ? "Schema · build" : "Schema"}>
        <NodeCountBadge parse={parse} />
      </PaneHeader>
      <div className="relative flex-1 min-h-0 overflow-y-auto">
        {parse.status === "ok" ? (
          <SchemaNodeRow
            node={parse.root}
            handlers={handlers}
            editable={editable}
            isRoot
          />
        ) : (
          <EmptyState parse={parse} editable={editable} />
        )}
      </div>
    </div>
  )
}

function NodeCountBadge({ parse }: { parse: ParseState }) {
  if (parse.status !== "ok") return null
  const count = countNodes(parse.root)
  return (
    <span className="text-[10px] text-muted-foreground">
      {count} field{count === 1 ? "" : "s"}
    </span>
  )
}

function countNodes(node: SchemaNode): number {
  let n = 1
  if (node.children) for (const c of node.children) n += countNodes(c)
  if (node.item) n += countNodes(node.item)
  return n
}

function EmptyState({
  parse,
  editable,
}: {
  parse: ParseState
  editable: boolean
}) {
  let msg: string
  if (editable) {
    msg = "Click + to start building a schema."
  } else if (parse.status === "error") {
    msg = "Fix the JSON to see your schema."
  } else {
    msg = "Paste JSON on the left to begin."
  }
  return (
    <div className="flex h-full items-center justify-center px-6 text-center text-xs text-muted-foreground">
      {msg}
    </div>
  )
}
