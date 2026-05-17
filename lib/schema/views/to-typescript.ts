import type { SchemaNode } from "@/lib/schema/types"

const IDENT_RE = /^[A-Za-z_$][A-Za-z0-9_$]*$/

function safeKey(key: string): string {
  if (IDENT_RE.test(key)) return key
  return JSON.stringify(key)
}

function pascal(name: string): string {
  if (!name) return "Schema"
  const cleaned = name.replace(/[^A-Za-z0-9_]/g, "_")
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
}

function primitive(node: SchemaNode): string {
  switch (node.kind) {
    case "string":
      return "string"
    case "number":
      return "number"
    case "boolean":
      return "boolean"
    case "null":
      return "null"
    case "unknown":
      return "unknown"
    default:
      return "unknown"
  }
}

function renderType(node: SchemaNode, indent: number): string {
  let inner = ""
  switch (node.kind) {
    case "object":
      inner = renderObject(node, indent)
      break
    case "array":
      inner = node.item
        ? `Array<${renderType(node.item, indent)}>`
        : "Array<unknown>"
      break
    default:
      inner = primitive(node)
  }
  if (node.nullable) inner = `${inner} | null`
  return inner
}

function renderObject(node: SchemaNode, indent: number): string {
  if (!node.children?.length) return "{}"
  const pad = "  ".repeat(indent + 1)
  const closing = "  ".repeat(indent)
  const lines = node.children.map((c) => {
    const opt = c.optional ? "?" : ""
    return `${pad}${safeKey(c.key)}${opt}: ${renderType(c, indent + 1)}`
  })
  return `{\n${lines.join("\n")}\n${closing}}`
}

/** Render the schema tree as a plain TypeScript type alias. */
export function generateTypeScript(root: SchemaNode, name = "data"): string {
  const typeName = pascal(name)
  const body = renderType(root, 0)
  return `export type ${typeName} = ${body}\n`
}
