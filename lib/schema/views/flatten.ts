import type { Refinement, SchemaNode } from "@/lib/schema/types"

export type FlatRow = {
  id: string
  path: string
  kind: SchemaNode["kind"]
  optional: boolean
  nullable: boolean
  refinements: Refinement[]
}

/**
 * Walk the schema tree and emit one row per node with its full dot/bracket
 * path, kind, and modifiers. Useful for the flat-table view.
 */
export function flattenSchema(root: SchemaNode): FlatRow[] {
  const out: FlatRow[] = []
  function walk(node: SchemaNode, path: string) {
    out.push({
      id: node.id,
      path: path || "$",
      kind: node.kind,
      optional: node.optional,
      nullable: node.nullable,
      refinements: node.refinements,
    })
    if (node.kind === "object" && node.children) {
      for (const c of node.children) {
        const childPath = path ? `${path}.${c.key}` : c.key
        walk(c, childPath)
      }
    }
    if (node.kind === "array" && node.item) {
      walk(node.item, `${path}[]`)
    }
  }
  walk(root, "")
  return out
}
