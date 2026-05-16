"use client"

import { useCallback, useEffect, useMemo, useReducer } from "react"
import { inferSchema, resetIdCounter } from "@/lib/schema/infer"
import { generateZodCode } from "@/lib/schema/generate"
import {
  addChild,
  changeKind,
  makeEmptyRoot,
  removeNode,
  renameKey,
  toggleNullable,
  toggleOptional,
  toggleRefinement,
  updateRefinementValue,
} from "@/lib/schema/mutate"
import type {
  Refinement,
  SchemaKind,
  SchemaNode,
} from "@/lib/schema/types"

export type Mode = "import" | "build"

export type ParseState =
  | { status: "empty" }
  | { status: "ok"; root: SchemaNode }
  | { status: "error"; message: string; position?: number }

type State = {
  mode: Mode
  raw: string
  parse: ParseState
  name: string
  strict: boolean
}

type Action =
  | { type: "set-mode"; value: Mode }
  | { type: "set-raw"; value: string }
  | { type: "set-name"; value: string }
  | { type: "toggle-strict" }
  | { type: "format" }
  | { type: "toggle-optional"; id: string }
  | { type: "toggle-nullable"; id: string }
  | { type: "toggle-refinement"; id: string; refinement: Refinement }
  | {
      type: "update-refinement-value"
      id: string
      kind: Refinement["kind"]
      value: number
    }
  | { type: "load-example"; raw: string; name?: string }
  | { type: "add-child"; parentId: string; kind: SchemaKind }
  | { type: "remove-node"; id: string }
  | { type: "rename-key"; id: string; key: string }
  | { type: "change-kind"; id: string; kind: SchemaKind }
  | { type: "reset-build" }

function parseRaw(raw: string): ParseState {
  if (!raw.trim()) return { status: "empty" }
  try {
    resetIdCounter()
    const parsed = JSON.parse(raw)
    return { status: "ok", root: inferSchema(parsed) }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid JSON"
    const match = /position (\d+)/.exec(message)
    const position = match ? Number(match[1]) : undefined
    return { status: "error", message, position }
  }
}

/**
 * Apply a SchemaNode-tree mutation in Build mode by treating the current parse
 * state as the source of truth. Falls back to seeding an empty root when the
 * user starts editing before anything is loaded.
 */
function withRoot(
  state: State,
  mutate: (root: SchemaNode) => SchemaNode
): State {
  const root =
    state.parse.status === "ok" ? state.parse.root : makeEmptyRoot()
  return { ...state, parse: { status: "ok", root: mutate(root) } }
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "set-mode": {
      if (action.value === "build" && state.parse.status !== "ok") {
        return {
          ...state,
          mode: "build",
          parse: { status: "ok", root: makeEmptyRoot() },
        }
      }
      return { ...state, mode: action.value }
    }
    case "set-raw":
      return { ...state, raw: action.value, parse: parseRaw(action.value) }
    case "set-name":
      return { ...state, name: action.value }
    case "toggle-strict":
      return { ...state, strict: !state.strict }
    case "format": {
      if (state.parse.status !== "ok") return state
      try {
        const pretty = JSON.stringify(JSON.parse(state.raw), null, 2)
        return { ...state, raw: pretty, parse: parseRaw(pretty) }
      } catch {
        return state
      }
    }
    case "load-example": {
      const parse = parseRaw(action.raw)
      return {
        ...state,
        mode: "import",
        raw: action.raw,
        parse,
        name: action.name ?? state.name,
      }
    }
    case "toggle-optional":
      if (state.parse.status !== "ok") return state
      return {
        ...state,
        parse: {
          status: "ok",
          root: toggleOptional(state.parse.root, action.id),
        },
      }
    case "toggle-nullable":
      if (state.parse.status !== "ok") return state
      return {
        ...state,
        parse: {
          status: "ok",
          root: toggleNullable(state.parse.root, action.id),
        },
      }
    case "toggle-refinement":
      if (state.parse.status !== "ok") return state
      return {
        ...state,
        parse: {
          status: "ok",
          root: toggleRefinement(state.parse.root, action.id, action.refinement),
        },
      }
    case "update-refinement-value":
      if (state.parse.status !== "ok") return state
      return {
        ...state,
        parse: {
          status: "ok",
          root: updateRefinementValue(
            state.parse.root,
            action.id,
            action.kind,
            action.value
          ),
        },
      }
    case "add-child":
      return withRoot(state, (root) => addChild(root, action.parentId, action.kind))
    case "remove-node":
      return withRoot(state, (root) => removeNode(root, action.id))
    case "rename-key":
      return withRoot(state, (root) => renameKey(root, action.id, action.key))
    case "change-kind":
      return withRoot(state, (root) => changeKind(root, action.id, action.kind))
    case "reset-build":
      return {
        ...state,
        mode: "build",
        raw: "",
        parse: { status: "ok", root: makeEmptyRoot() },
      }
  }
}

const STARTER_JSON = `{
  "id": "9f9e51d9-22b3-4f7a-8d11-9b4ed8bd1c2a",
  "email": "vito@corleone.family",
  "displayName": "Don Vito",
  "age": 53,
  "isMember": true,
  "website": "https://corleone.family",
  "joinedAt": "2024-08-12T14:00:00Z",
  "address": {
    "street": "120 Mulberry St",
    "city": "New York",
    "zip": "10013"
  },
  "tags": ["family", "business"]
}`

const STORAGE_KEY = "zodfather:draft:v2"

type Persisted = {
  raw: string
  name: string
  strict: boolean
  mode: Mode
}

function loadPersisted(): Persisted | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Persisted>
    if (typeof parsed.raw !== "string") return null
    return {
      raw: parsed.raw,
      name: typeof parsed.name === "string" ? parsed.name : "user",
      strict: Boolean(parsed.strict),
      mode: parsed.mode === "build" ? "build" : "import",
    }
  } catch {
    return null
  }
}

export function useSchemaState() {
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    const persisted = loadPersisted()
    const raw = persisted?.raw ?? STARTER_JSON
    return {
      mode: persisted?.mode ?? "import",
      raw,
      parse: parseRaw(raw),
      name: persisted?.name ?? "user",
      strict: persisted?.strict ?? false,
    }
  })

  useEffect(() => {
    if (typeof window === "undefined") return
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          raw: state.raw,
          name: state.name,
          strict: state.strict,
          mode: state.mode,
        })
      )
    } catch {
      // localStorage may be unavailable (private mode); silently ignore.
    }
  }, [state.raw, state.name, state.strict, state.mode])

  const setMode = useCallback(
    (value: Mode) => dispatch({ type: "set-mode", value }),
    []
  )
  const setRaw = useCallback(
    (value: string) => dispatch({ type: "set-raw", value }),
    []
  )
  const setName = useCallback(
    (value: string) => dispatch({ type: "set-name", value }),
    []
  )
  const toggleStrict = useCallback(() => dispatch({ type: "toggle-strict" }), [])
  const format = useCallback(() => dispatch({ type: "format" }), [])
  const onToggleOptional = useCallback(
    (id: string) => dispatch({ type: "toggle-optional", id }),
    []
  )
  const onToggleNullable = useCallback(
    (id: string) => dispatch({ type: "toggle-nullable", id }),
    []
  )
  const onToggleRefinement = useCallback(
    (id: string, refinement: Refinement) =>
      dispatch({ type: "toggle-refinement", id, refinement }),
    []
  )
  const onUpdateRefinementValue = useCallback(
    (id: string, kind: Refinement["kind"], value: number) =>
      dispatch({ type: "update-refinement-value", id, kind, value }),
    []
  )
  const loadExample = useCallback(
    (raw: string, name?: string) =>
      dispatch({ type: "load-example", raw, name }),
    []
  )
  const onAddChild = useCallback(
    (parentId: string, kind: SchemaKind) =>
      dispatch({ type: "add-child", parentId, kind }),
    []
  )
  const onRemoveNode = useCallback(
    (id: string) => dispatch({ type: "remove-node", id }),
    []
  )
  const onRenameKey = useCallback(
    (id: string, key: string) => dispatch({ type: "rename-key", id, key }),
    []
  )
  const onChangeKind = useCallback(
    (id: string, kind: SchemaKind) =>
      dispatch({ type: "change-kind", id, kind }),
    []
  )
  const resetBuild = useCallback(() => dispatch({ type: "reset-build" }), [])

  const code = useMemo(() => {
    if (state.parse.status !== "ok") return ""
    return generateZodCode(state.parse.root, state.name, {
      strict: state.strict,
    })
  }, [state.parse, state.name, state.strict])

  const fieldCount = useMemo(() => {
    if (state.parse.status !== "ok") return null
    return countNodes(state.parse.root)
  }, [state.parse])

  return {
    mode: state.mode,
    raw: state.raw,
    name: state.name,
    strict: state.strict,
    parse: state.parse,
    code,
    fieldCount,
    setMode,
    setRaw,
    setName,
    toggleStrict,
    format,
    loadExample,
    resetBuild,
    onToggleOptional,
    onToggleNullable,
    onToggleRefinement,
    onUpdateRefinementValue,
    onAddChild,
    onRemoveNode,
    onRenameKey,
    onChangeKind,
  }
}

function countNodes(node: SchemaNode): number {
  let n = 1
  if (node.children) for (const c of node.children) n += countNodes(c)
  if (node.item) n += countNodes(node.item)
  return n
}

export { STARTER_JSON }
