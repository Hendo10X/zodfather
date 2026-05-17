import type { SchemaNode } from "@/lib/schema/types"

type JsonSchemaValue = {
  type?: string | string[]
  format?: string
  minimum?: number
  maximum?: number
  minLength?: number
  maxLength?: number
  pattern?: string
  properties?: Record<string, JsonSchemaValue>
  required?: string[]
  items?: JsonSchemaValue
  additionalProperties?: boolean
  $schema?: string
  title?: string
}

const REFINEMENT_FORMATS = new Map<string, string>([
  ["email", "email"],
  ["url", "uri"],
  ["uuid", "uuid"],
  ["datetime", "date-time"],
])

function nodeToJsonSchema(node: SchemaNode): JsonSchemaValue {
  let value = innerJsonSchema(node)
  if (node.nullable) {
    if (Array.isArray(value.type)) {
      if (!value.type.includes("null")) value.type = [...value.type, "null"]
    } else if (typeof value.type === "string") {
      value = { ...value, type: [value.type, "null"] }
    }
  }
  return value
}

function innerJsonSchema(node: SchemaNode): JsonSchemaValue {
  switch (node.kind) {
    case "string": {
      const out: JsonSchemaValue = { type: "string" }
      for (const r of node.refinements) {
        const fmt = REFINEMENT_FORMATS.get(r.kind)
        if (fmt) out.format = fmt
        if (r.kind === "min" && "value" in r) out.minLength = r.value
        if (r.kind === "max" && "value" in r) out.maxLength = r.value
        if (r.kind === "regex" && "value" in r) out.pattern = r.value
      }
      return out
    }
    case "number": {
      const out: JsonSchemaValue = { type: "number" }
      for (const r of node.refinements) {
        if (r.kind === "int") out.type = "integer"
        if (r.kind === "min" && "value" in r) out.minimum = r.value
        if (r.kind === "max" && "value" in r) out.maximum = r.value
        if (r.kind === "positive") out.minimum = 0
        if (r.kind === "negative") out.maximum = 0
      }
      return out
    }
    case "boolean":
      return { type: "boolean" }
    case "null":
      return { type: "null" }
    case "unknown":
      return {}
    case "array":
      return {
        type: "array",
        items: node.item ? nodeToJsonSchema(node.item) : {},
      }
    case "object": {
      const props: Record<string, JsonSchemaValue> = {}
      const required: string[] = []
      for (const c of node.children ?? []) {
        props[c.key] = nodeToJsonSchema(c)
        if (!c.optional) required.push(c.key)
      }
      const out: JsonSchemaValue = {
        type: "object",
        properties: props,
      }
      if (required.length) out.required = required
      return out
    }
  }
}

/** Render the schema tree as draft-07 JSON Schema. */
export function generateJsonSchema(root: SchemaNode, name = "data"): string {
  const body = nodeToJsonSchema(root)
  const doc: JsonSchemaValue = {
    $schema: "http://json-schema.org/draft-07/schema#",
    title: name.charAt(0).toUpperCase() + name.slice(1),
    ...body,
  }
  return JSON.stringify(doc, null, 2)
}
