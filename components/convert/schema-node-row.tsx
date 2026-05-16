"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowDown01Icon,
  ArrowRight01Icon,
  Delete02Icon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons"
import { cn } from "@/lib/utils"
import type { Refinement, SchemaKind, SchemaNode } from "@/lib/schema/types"
import { REFINEMENT_CATALOG } from "@/lib/schema/refinements"
import { RefinementChip } from "./refinement-chip"
import { KindPicker } from "./kind-picker"

export type SchemaRowHandlers = {
  onToggleOptional: (id: string) => void
  onToggleNullable: (id: string) => void
  onToggleRefinement: (id: string, refinement: Refinement) => void
  onUpdateRefinementValue: (
    id: string,
    kind: Refinement["kind"],
    value: number
  ) => void
  onAddChild?: (parentId: string, kind: SchemaKind) => void
  onRemoveNode?: (id: string) => void
  onRenameKey?: (id: string, key: string) => void
  onChangeKind?: (id: string, kind: SchemaKind) => void
}

type Props = {
  node: SchemaNode
  depth?: number
  editable?: boolean
  handlers: SchemaRowHandlers
  isArrayItem?: boolean
  /** True for the root of the tree (used to suppress remove/rename). */
  isRoot?: boolean
}

export function SchemaNodeRow({
  node,
  depth = 0,
  editable = false,
  handlers,
  isArrayItem = false,
  isRoot = false,
}: Props) {
  const [open, setOpen] = useState(true)
  const composite = node.kind === "object" || node.kind === "array"

  const showKindPicker = editable && !isRoot
  const showRename =
    editable && !isRoot && !isArrayItem && node.key !== ""
  const showAddChild =
    editable && node.kind === "object"
  const showAddArrayItem =
    editable && node.kind === "array" && !node.item
  const showRemove = editable && !isRoot

  return (
    <div
      className={cn(
        "border-b border-border/40 last:border-b-0",
        composite && !isRoot && "bg-muted/18"
      )}
    >
      <div
        className={cn(
          "group flex items-start gap-2 px-4 py-2.5 transition-colors hover:bg-muted/40",
          isRoot && "bg-muted/20"
        )}
        style={{ paddingLeft: 16 + depth * 14 }}
      >
        <button
          type="button"
          onClick={() => composite && setOpen((v) => !v)}
          className={cn(
            "mt-1 flex size-3 items-center justify-center text-muted-foreground transition-colors",
            composite ? "hover:text-foreground" : "invisible"
          )}
          aria-label={open ? "Collapse" : "Expand"}
        >
          {composite ? (
            <HugeiconsIcon
              icon={open ? ArrowDown01Icon : ArrowRight01Icon}
              size={10}
            />
          ) : null}
        </button>

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <KeyLabel
              node={node}
              depth={depth}
              isArrayItem={isArrayItem}
              isRoot={isRoot}
              editable={showRename}
              onRename={handlers.onRenameKey}
            />

            {showKindPicker && handlers.onChangeKind ? (
              <KindPicker
                value={node.kind}
                onChange={(k) => handlers.onChangeKind!(node.id, k)}
              />
            ) : (
              <KindBadge node={node} />
            )}

            {node.optional && <FlagBadge>optional</FlagBadge>}
            {node.nullable && <FlagBadge>nullable</FlagBadge>}
          </div>

          {(node.kind === "string" || node.kind === "number") && (
            <div className="flex flex-wrap items-center gap-1">
              {REFINEMENT_CATALOG[node.kind].map((entry) => {
                const active = node.refinements.find(
                  (r) => r.kind === entry.kind
                )
                const activeValue =
                  active && "value" in active ? (active.value as number) : undefined
                return (
                  <RefinementChip
                    key={entry.kind}
                    label={entry.label}
                    active={Boolean(active)}
                    needsValue={entry.needsValue}
                    value={
                      activeValue ?? (entry.defaultValue as number | undefined)
                    }
                    onToggle={() => {
                      if (active) {
                        handlers.onToggleRefinement(node.id, active)
                      } else {
                        const next =
                          entry.needsValue && typeof entry.defaultValue === "number"
                            ? ({
                                kind: entry.kind,
                                value: entry.defaultValue,
                              } as Refinement)
                            : ({ kind: entry.kind } as Refinement)
                        handlers.onToggleRefinement(node.id, next)
                      }
                    }}
                    onValueChange={(v) =>
                      handlers.onUpdateRefinementValue(node.id, entry.kind, v)
                    }
                  />
                )
              })}
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {!isRoot && !isArrayItem ? (
            <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
              <ModifierToggle
                label="opt"
                active={node.optional}
                onClick={() => handlers.onToggleOptional(node.id)}
              />
              <ModifierToggle
                label="null"
                active={node.nullable}
                onClick={() => handlers.onToggleNullable(node.id)}
              />
            </div>
          ) : null}

          {showRemove && handlers.onRemoveNode ? (
            <RowIconButton
              label="Remove"
              onClick={() => handlers.onRemoveNode!(node.id)}
              icon={Delete02Icon}
              danger
            />
          ) : null}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {composite && open ? (
          <motion.div
            key="children"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            {node.kind === "object" &&
              node.children?.map((c) => (
                <SchemaNodeRow
                  key={c.id}
                  node={c}
                  depth={depth + 1}
                  editable={editable}
                  handlers={handlers}
                />
              ))}
            {node.kind === "array" && node.item ? (
              <SchemaNodeRow
                node={node.item}
                depth={depth + 1}
                editable={editable}
                handlers={handlers}
                isArrayItem
              />
            ) : null}

            {showAddChild && handlers.onAddChild ? (
              <AddRow
                depth={depth + 1}
                label="add field"
                onAdd={(kind) => handlers.onAddChild!(node.id, kind)}
              />
            ) : null}
            {showAddArrayItem && handlers.onAddChild ? (
              <AddRow
                depth={depth + 1}
                label="set item type"
                onAdd={(kind) => handlers.onAddChild!(node.id, kind)}
              />
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

function KeyLabel({
  node,
  depth,
  isArrayItem,
  isRoot,
  editable,
  onRename,
}: {
  node: SchemaNode
  depth: number
  isArrayItem: boolean
  isRoot: boolean
  editable: boolean
  onRename?: (id: string, key: string) => void
}) {
  const fallback = isArrayItem ? "(items)" : isRoot ? "root" : node.key
  const [draft, setDraft] = useState(node.key)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setDraft(node.key)
  }, [node.key])

  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.width = `${Math.max(2, draft.length || fallback.length)}ch`
  }, [draft, fallback])

  if (!editable) {
    return (
      <span
        className={cn(
          "font-mono text-[12px]",
          isArrayItem || isRoot
            ? "text-muted-foreground"
            : "text-foreground"
        )}
      >
        {fallback || `field${depth}`}
      </span>
    )
  }

  return (
    <input
      ref={inputRef}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        const trimmed = draft.trim()
        if (!trimmed || trimmed === node.key) {
          setDraft(node.key)
          return
        }
        onRename?.(node.id, trimmed)
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          ;(e.target as HTMLInputElement).blur()
        }
        if (e.key === "Escape") {
          setDraft(node.key)
          ;(e.target as HTMLInputElement).blur()
        }
      }}
      className={cn(
        "min-w-0 border-b border-transparent bg-transparent font-mono text-[12px] text-foreground outline-none",
        "hover:border-border focus:border-foreground/40"
      )}
      spellCheck={false}
    />
  )
}

function KindBadge({ node }: { node: SchemaNode }) {
  const label =
    node.kind === "array"
      ? "array"
      : node.kind === "object"
        ? "object"
        : node.kind
  return (
    <span className="font-mono text-[10px] text-muted-foreground">{label}</span>
  )
}

function FlagBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-muted px-1.5 py-px font-mono text-[9px] text-muted-foreground">
      {children}
    </span>
  )
}

function ModifierToggle({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-sm border px-1.5 py-0.5 font-mono text-[9px] transition-colors",
        active
          ? "border-foreground/80 bg-foreground text-background"
          : "border-border/70 text-muted-foreground hover:border-foreground/40 hover:text-foreground"
      )}
    >
      {label}
    </button>
  )
}

function RowIconButton({
  label,
  onClick,
  icon,
  danger,
}: {
  label: string
  onClick: () => void
  icon: Parameters<typeof HugeiconsIcon>[0]["icon"]
  danger?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "inline-flex size-5 items-center justify-center rounded-sm text-muted-foreground transition-colors",
        "opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
        danger
          ? "hover:bg-destructive/10 hover:text-destructive"
          : "hover:bg-muted hover:text-foreground"
      )}
    >
      <HugeiconsIcon icon={icon} size={11} />
    </button>
  )
}

const ADD_KINDS: SchemaKind[] = [
  "string",
  "number",
  "boolean",
  "object",
  "array",
]

function AddRow({
  depth,
  label,
  onAdd,
}: {
  depth: number
  label: string
  onAdd: (kind: SchemaKind) => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <div
      className="group flex items-center gap-2 py-2"
      style={{ paddingLeft: 16 + depth * 14 + 18 }}
    >
      {open ? (
        <div className="flex flex-wrap items-center gap-1">
          {ADD_KINDS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                onAdd(k)
                setOpen(false)
              }}
              className="rounded-full border border-border/70 px-2 py-0.5 font-mono text-[10px] text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
            >
              {k}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="px-1.5 font-mono text-[10px] text-muted-foreground transition-colors hover:text-foreground"
          >
            cancel
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <HugeiconsIcon icon={PlusSignIcon} size={10} />
          {label}
        </button>
      )}
    </div>
  )
}
