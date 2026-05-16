export type PrimitiveType =
  | "string"
  | "number"
  | "boolean"
  | "null"
  | "unknown"

export type SchemaKind = PrimitiveType | "object" | "array"

export type StringRefinement =
  | { kind: "email" }
  | { kind: "url" }
  | { kind: "uuid" }
  | { kind: "datetime" }
  | { kind: "min"; value: number }
  | { kind: "max"; value: number }
  | { kind: "regex"; value: string }

export type NumberRefinement =
  | { kind: "int" }
  | { kind: "positive" }
  | { kind: "negative" }
  | { kind: "min"; value: number }
  | { kind: "max"; value: number }

export type Refinement = StringRefinement | NumberRefinement

export type SchemaNode = {
  id: string
  /** dot-path key from root, used for stable identity */
  path: string
  /** Local key (object property name or "" for the root) */
  key: string
  kind: SchemaKind
  /** Whether the field is wrapped with `.optional()` */
  optional: boolean
  /** Whether the field is wrapped with `.nullable()` */
  nullable: boolean
  /** Refinements applied to primitives */
  refinements: Refinement[]
  /** Object children, ordered */
  children?: SchemaNode[]
  /** Array element schema (unified shape) */
  item?: SchemaNode
  /** Sampled value used for hints/preview */
  sample?: unknown
}

export type RefinementCatalogEntry = {
  kind: Refinement["kind"]
  label: string
  /** Whether this refinement requires a numeric argument */
  needsValue?: boolean
  /** Default value for argument refinements */
  defaultValue?: number | string
}
