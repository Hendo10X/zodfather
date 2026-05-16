import type { PrimitiveType, RefinementCatalogEntry } from "./types"

export const REFINEMENT_CATALOG: Record<PrimitiveType, RefinementCatalogEntry[]> = {
  string: [
    { kind: "email", label: "email" },
    { kind: "url", label: "url" },
    { kind: "uuid", label: "uuid" },
    { kind: "datetime", label: "datetime" },
    { kind: "min", label: "min", needsValue: true, defaultValue: 1 },
    { kind: "max", label: "max", needsValue: true, defaultValue: 255 },
  ],
  number: [
    { kind: "int", label: "int" },
    { kind: "positive", label: "positive" },
    { kind: "negative", label: "negative" },
    { kind: "min", label: "min", needsValue: true, defaultValue: 0 },
    { kind: "max", label: "max", needsValue: true, defaultValue: 100 },
  ],
  boolean: [],
  null: [],
  unknown: [],
}

const URL_RE = /^https?:\/\/\S+$/i
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/

export function inferStringRefinements(value: string): Array<"email" | "url" | "uuid" | "datetime"> {
  if (UUID_RE.test(value)) return ["uuid"]
  if (EMAIL_RE.test(value)) return ["email"]
  if (URL_RE.test(value)) return ["url"]
  if (ISO_RE.test(value)) return ["datetime"]
  return []
}

export function inferNumberRefinements(value: number): Array<"int"> {
  if (Number.isInteger(value)) return ["int"]
  return []
}
