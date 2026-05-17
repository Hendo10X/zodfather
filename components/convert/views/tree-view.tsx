"use client"

import type { SchemaNode } from "@/lib/schema/types"
import {
  SchemaNodeRow,
  type SchemaRowHandlers,
} from "@/components/convert/schema-node-row"

type Props = {
  root: SchemaNode
  editable: boolean
  handlers: SchemaRowHandlers
}

export function TreeView({ root, editable, handlers }: Props) {
  return (
    <div className="min-h-0 overflow-y-auto">
      <SchemaNodeRow
        node={root}
        handlers={handlers}
        editable={editable}
        isRoot
      />
    </div>
  )
}
