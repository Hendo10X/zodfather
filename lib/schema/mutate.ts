import type { Refinement, SchemaKind, SchemaNode } from "./types"

function makeBuilderId() {
  return `n_${Math.random().toString(36).slice(2, 10)}`
}

/** Create a fresh node for the schema builder (Build mode). */
export function makeNode(opts: {
  key: string
  kind: SchemaKind
  path?: string
}): SchemaNode {
  const { key, kind, path } = opts
  return {
    id: makeBuilderId(),
    path: path ?? key ?? "$",
    key,
    kind,
    optional: false,
    nullable: false,
    refinements: [],
    children: kind === "object" ? [] : undefined,
    item: undefined,
  }
}

/** Root used when the user enters Build mode from scratch. */
export function makeEmptyRoot(): SchemaNode {
  return makeNode({ key: "", kind: "object" })
}

/**
 * Immutably map over a schema tree, applying `fn` to every node and returning
 * a new tree that shares unchanged subtrees by reference.
 */
export function mapTree(
  node: SchemaNode,
  fn: (n: SchemaNode) => SchemaNode
): SchemaNode {
  const mapped = fn(node)
  if (mapped.kind === "object" && mapped.children) {
    const newChildren = mapped.children.map((c) => mapTree(c, fn))
    const changed = newChildren.some((c, i) => c !== mapped.children![i])
    if (changed) return { ...mapped, children: newChildren }
    return mapped
  }
  if (mapped.kind === "array" && mapped.item) {
    const newItem = mapTree(mapped.item, fn)
    if (newItem !== mapped.item) return { ...mapped, item: newItem }
    return mapped
  }
  return mapped
}

export function updateNode(
  root: SchemaNode,
  id: string,
  update: (n: SchemaNode) => SchemaNode
): SchemaNode {
  return mapTree(root, (n) => (n.id === id ? update(n) : n))
}

export function toggleOptional(root: SchemaNode, id: string): SchemaNode {
  return updateNode(root, id, (n) => ({ ...n, optional: !n.optional }))
}

export function toggleNullable(root: SchemaNode, id: string): SchemaNode {
  return updateNode(root, id, (n) => ({ ...n, nullable: !n.nullable }))
}

function refinementsEqual(a: Refinement, b: Refinement): boolean {
  if (a.kind !== b.kind) return false
  const av = "value" in a ? a.value : undefined
  const bv = "value" in b ? b.value : undefined
  return av === bv
}

export function toggleRefinement(
  root: SchemaNode,
  id: string,
  refinement: Refinement
): SchemaNode {
  return updateNode(root, id, (n) => {
    const existingIdx = n.refinements.findIndex((r) => r.kind === refinement.kind)
    if (existingIdx === -1) {
      return { ...n, refinements: [...n.refinements, refinement] }
    }
    const next = n.refinements.slice()
    next.splice(existingIdx, 1)
    return { ...n, refinements: next }
  })
}

/** Append a new child to an object, or set the item type of an empty array. */
export function addChild(
  root: SchemaNode,
  parentId: string,
  kind: SchemaKind
): SchemaNode {
  return mapTree(root, (n) => {
    if (n.id !== parentId) return n
    if (n.kind === "object") {
      const existing = new Set((n.children ?? []).map((c) => c.key))
      let key = "field"
      let i = 1
      while (existing.has(key)) {
        key = `field${i++}`
      }
      const child = makeNode({ key, kind })
      return { ...n, children: [...(n.children ?? []), child] }
    }
    if (n.kind === "array" && !n.item) {
      return { ...n, item: makeNode({ key: "", kind }) }
    }
    return n
  })
}

/** Remove a node from its parent. The root cannot be removed. */
export function removeNode(root: SchemaNode, id: string): SchemaNode {
  if (root.id === id) return root
  return mapTree(root, (n) => {
    if (n.kind === "object" && n.children?.length) {
      const filtered = n.children.filter((c) => c.id !== id)
      if (filtered.length !== n.children.length) {
        return { ...n, children: filtered }
      }
    }
    if (n.kind === "array" && n.item?.id === id) {
      return { ...n, item: undefined }
    }
    return n
  })
}

/** Rename a node's key in place. */
export function renameKey(
  root: SchemaNode,
  id: string,
  key: string
): SchemaNode {
  return updateNode(root, id, (n) => ({ ...n, key }))
}

/**
 * Change a node's kind. Wipes refinements and resets `children`/`item` to
 * match the new shape — switching from `object` to `string` drops the
 * children, switching from `string` to `array` clears refinements, etc.
 */
export function changeKind(
  root: SchemaNode,
  id: string,
  kind: SchemaKind
): SchemaNode {
  return updateNode(root, id, (n) => {
    if (n.kind === kind) return n
    return {
      ...n,
      kind,
      refinements: [],
      children: kind === "object" ? [] : undefined,
      item: undefined,
    }
  })
}

export function updateRefinementValue(
  root: SchemaNode,
  id: string,
  kind: Refinement["kind"],
  value: number
): SchemaNode {
  return updateNode(root, id, (n) => {
    const next = n.refinements.map((r) =>
      r.kind === kind && "value" in r ? { ...r, value } : r
    )
    return { ...n, refinements: next as Refinement[] }
  })
  void refinementsEqual
}
