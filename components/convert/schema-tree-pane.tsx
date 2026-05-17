"use client"

import { useMemo, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import type { SchemaNode } from "@/lib/schema/types"
import type { ParseState } from "@/hooks/use-schema-state"
import { generateJsonSchema } from "@/lib/schema/views/to-json-schema"
import { generateTypeScript } from "@/lib/schema/views/to-typescript"
import { PaneHeader } from "./json-input-pane"
import { ViewModeTabs, type ViewMode } from "./views/view-mode-tabs"
import { TreeView } from "./views/tree-view"
import { HierarchyView } from "./views/hierarchy-view"
import { MindMapView } from "./views/mindmap-view"
import { TableView } from "./views/table-view"
import { CodeView } from "./views/code-view"
import type { SchemaRowHandlers } from "./schema-node-row"

type Props = {
  parse: ParseState
  /** Name used for JSON Schema title / TypeScript export. */
  schemaName: string
  /** Tree view supports editing in Build mode. Other views are read-only. */
  editable: boolean
  handlers: SchemaRowHandlers
}

export function SchemaTreePane({
  parse,
  schemaName,
  editable,
  handlers,
}: Props) {
  const [view, setView] = useState<ViewMode>("tree")

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PaneHeader label={editable ? "Schema · build" : "Schema"}>
        <NodeCountBadge parse={parse} />
      </PaneHeader>

      <div className="flex h-9 shrink-0 items-end border-b border-border/60 px-2">
        <ViewModeTabs value={view} onChange={setView} />
      </div>

      <div className="relative flex-1 min-h-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 flex min-h-0 flex-col"
          >
            {parse.status === "ok" ? (
              <ViewBody
                view={view}
                root={parse.root}
                schemaName={schemaName}
                editable={editable}
                handlers={handlers}
              />
            ) : (
              <EmptyState parse={parse} editable={editable} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

function ViewBody({
  view,
  root,
  schemaName,
  editable,
  handlers,
}: {
  view: ViewMode
  root: SchemaNode
  schemaName: string
  editable: boolean
  handlers: SchemaRowHandlers
}) {
  const jsonSchemaCode = useMemo(() => {
    if (view !== "jsonSchema") return ""
    return generateJsonSchema(root, schemaName)
  }, [view, root, schemaName])

  const typescriptCode = useMemo(() => {
    if (view !== "typescript") return ""
    return generateTypeScript(root, schemaName)
  }, [view, root, schemaName])

  switch (view) {
    case "tree":
      return <TreeView root={root} editable={editable} handlers={handlers} />
    case "hierarchy":
      return <HierarchyView root={root} />
    case "mindmap":
      return <MindMapView root={root} />
    case "table":
      return <TableView root={root} />
    case "jsonSchema":
      return <CodeView code={jsonSchemaCode} lang="json" />
    case "typescript":
      return <CodeView code={typescriptCode} lang="typescript" />
  }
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
