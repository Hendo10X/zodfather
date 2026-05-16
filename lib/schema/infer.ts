import {
  inferNumberRefinements,
  inferStringRefinements,
} from "./refinements"
import type { PrimitiveType, Refinement, SchemaNode } from "./types"

let idCounter = 0
function makeId(path: string) {
  idCounter += 1
  return `${path || "$"}#${idCounter}`
}

function detectPrimitive(value: unknown): PrimitiveType {
  if (value === null) return "null"
  switch (typeof value) {
    case "string":
      return "string"
    case "number":
      return "number"
    case "boolean":
      return "boolean"
    default:
      return "unknown"
  }
}

function autoRefinements(value: unknown): Refinement[] {
  if (typeof value === "string") {
    return inferStringRefinements(value).map((kind) => ({ kind }) as Refinement)
  }
  if (typeof value === "number") {
    return inferNumberRefinements(value).map((kind) => ({ kind }) as Refinement)
  }
  return []
}

/**
 * Build a SchemaNode tree from a parsed JSON value.
 * - Objects: ordered children keyed by property.
 * - Arrays: unified element schema (merged across samples).
 * - Primitives: detected type + auto-detected refinements (email, uuid, int…).
 */
export function inferSchema(value: unknown, key = "", path = ""): SchemaNode {
  if (Array.isArray(value)) {
    const sampledItems = value.slice(0, 50)
    const itemSchemas = sampledItems.map((v, i) =>
      inferSchema(v, "", `${path}[${i}]`)
    )
    const item =
      itemSchemas.length === 0
        ? makeUnknownNode("", `${path}[]`)
        : mergeNodes(itemSchemas, `${path}[]`)
    return {
      id: makeId(path),
      path: path || "$",
      key,
      kind: "array",
      optional: false,
      nullable: false,
      refinements: [],
      item,
      sample: value,
    }
  }

  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
    const children = entries.map(([childKey, childValue]) => {
      const childPath = path ? `${path}.${childKey}` : childKey
      return inferSchema(childValue, childKey, childPath)
    })
    return {
      id: makeId(path),
      path: path || "$",
      key,
      kind: "object",
      optional: false,
      nullable: false,
      refinements: [],
      children,
      sample: value,
    }
  }

  const kind = detectPrimitive(value)
  return {
    id: makeId(path),
    path: path || "$",
    key,
    kind,
    optional: false,
    nullable: kind === "null",
    refinements: autoRefinements(value),
    sample: value,
  }
}

function makeUnknownNode(key: string, path: string): SchemaNode {
  return {
    id: makeId(path),
    path: path || "$",
    key,
    kind: "unknown",
    optional: false,
    nullable: false,
    refinements: [],
  }
}

/**
 * Merge multiple sibling array-item schemas into a single representative shape.
 * - If kinds disagree, fall back to `unknown`.
 * - For objects, union the children: keys that don't appear in every sample are marked optional.
 * - For arrays, recursively merge the inner item.
 */
function mergeNodes(nodes: SchemaNode[], path: string): SchemaNode {
  const kinds = new Set(nodes.map((n) => n.kind))
  if (kinds.size > 1) {
    // Allow `null` to be folded into another kind by promoting nullability.
    if (kinds.has("null") && kinds.size === 2) {
      const nonNull = nodes.find((n) => n.kind !== "null")!
      return { ...nonNull, nullable: true, path: path || "$" }
    }
    return makeUnknownNode("", path)
  }

  const [first] = nodes
  if (first.kind === "object") {
    const keyToNodes = new Map<string, SchemaNode[]>()
    for (const n of nodes) {
      for (const child of n.children ?? []) {
        const arr = keyToNodes.get(child.key) ?? []
        arr.push(child)
        keyToNodes.set(child.key, arr)
      }
    }
    const total = nodes.length
    const children: SchemaNode[] = []
    for (const [childKey, group] of keyToNodes) {
      const childPath = path ? `${path}.${childKey}` : childKey
      const merged = mergeNodes(group, childPath)
      merged.key = childKey
      if (group.length < total) merged.optional = true
      children.push(merged)
    }
    return {
      id: makeId(path),
      path: path || "$",
      key: "",
      kind: "object",
      optional: false,
      nullable: false,
      refinements: [],
      children,
    }
  }

  if (first.kind === "array") {
    const items = nodes
      .map((n) => n.item)
      .filter((x): x is SchemaNode => Boolean(x))
    const item =
      items.length === 0
        ? makeUnknownNode("", `${path}[]`)
        : mergeNodes(items, `${path}[]`)
    return {
      id: makeId(path),
      path: path || "$",
      key: "",
      kind: "array",
      optional: false,
      nullable: false,
      refinements: [],
      item,
    }
  }

  // Primitive: union refinements that ALL samples have (intersection).
  const sharedRefinements =
    nodes
      .map((n) => n.refinements)
      .reduce<Refinement[]>((acc, list, idx) => {
        if (idx === 0) return [...list]
        return acc.filter((r) =>
          list.some(
            (other) =>
              other.kind === r.kind &&
              ("value" in other ? other.value : null) ===
                ("value" in r ? r.value : null)
          )
        )
      }, []) ?? []

  return {
    id: makeId(path),
    path: path || "$",
    key: "",
    kind: first.kind,
    optional: false,
    nullable: false,
    refinements: sharedRefinements,
  }
}

export function resetIdCounter() {
  idCounter = 0
}
