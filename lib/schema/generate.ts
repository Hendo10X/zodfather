import type { Refinement, SchemaNode } from "./types"

const IDENT_RE = /^[A-Za-z_$][A-Za-z0-9_$]*$/

function safeKey(key: string): string {
  if (IDENT_RE.test(key)) return key
  return JSON.stringify(key)
}

function refinementToCode(r: Refinement): string {
  switch (r.kind) {
    case "email":
    case "url":
    case "uuid":
    case "datetime":
    case "int":
    case "positive":
    case "negative":
      return `.${r.kind}()`
    case "min":
    case "max":
    case "regex":
      if ("value" in r) {
        const v = r.kind === "regex" ? `/${r.value}/` : r.value
        return `.${r.kind}(${v})`
      }
      return ""
  }
}

type RenderOptions = { strict: boolean }

function nodeToCode(node: SchemaNode, indent: number, opts: RenderOptions): string {
  const inner = innerCode(node, indent, opts)
  let suffix = ""
  if (node.kind === "object" && opts.strict && node.children?.length) {
    suffix += ".strict()"
  }
  if (node.refinements.length) {
    suffix += node.refinements.map(refinementToCode).join("")
  }
  if (node.nullable) suffix += ".nullable()"
  if (node.optional) suffix += ".optional()"
  return inner + suffix
}

function innerCode(node: SchemaNode, indent: number, opts: RenderOptions): string {
  switch (node.kind) {
    case "string":
      return "z.string()"
    case "number":
      return "z.number()"
    case "boolean":
      return "z.boolean()"
    case "null":
      return "z.null()"
    case "unknown":
      return "z.unknown()"
    case "array": {
      if (!node.item) return "z.array(z.unknown())"
      return `z.array(${nodeToCode(node.item, indent, opts)})`
    }
    case "object": {
      if (!node.children?.length) return "z.object({})"
      const pad = "  ".repeat(indent + 1)
      const closing = "  ".repeat(indent)
      const lines = node.children.map((child) => {
        return `${pad}${safeKey(child.key)}: ${nodeToCode(child, indent + 1, opts)},`
      })
      return `z.object({\n${lines.join("\n")}\n${closing}})`
    }
  }
}

/**
 * Render the schema tree as a complete TypeScript file:
 *   import { z } from "zod"
 *   export const <name>Schema = ...
 *   export type <Name> = z.infer<typeof <name>Schema>
 */
export function generateZodCode(
  root: SchemaNode,
  name = "data",
  options: Partial<RenderOptions> = {}
): string {
  const opts: RenderOptions = { strict: false, ...options }
  const lower = sanitizeName(name)
  const upper = lower.charAt(0).toUpperCase() + lower.slice(1)
  const schemaName = `${lower}Schema`
  const body = nodeToCode(root, 0, opts)
  return [
    `import { z } from "zod"`,
    ``,
    `export const ${schemaName} = ${body}`,
    ``,
    `export type ${upper} = z.infer<typeof ${schemaName}>`,
    ``,
  ].join("\n")
}

function sanitizeName(name: string): string {
  const cleaned = name.replace(/[^A-Za-z0-9_$]/g, "")
  if (!cleaned) return "data"
  if (/^[0-9]/.test(cleaned)) return `_${cleaned}`
  return cleaned.charAt(0).toLowerCase() + cleaned.slice(1)
}
